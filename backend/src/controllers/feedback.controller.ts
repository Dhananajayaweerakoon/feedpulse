import { Request, Response } from 'express';
import Feedback from '../models/Feedback';
import { analyzeWithGemini, generateWeeklySummary } from '../services/gemini.service';
import { SortOrder } from 'mongoose';
export async function submitFeedback(req: Request, res: Response) {
  try {
    const { title, description, category, submitterName, submitterEmail } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ success: false, data: null, error: 'Missing required fields', message: 'Bad request' });
    }
    if (description.length < 20) {
      return res.status(400).json({ success: false, data: null, error: 'Description too short', message: 'Min 20 characters' });
    }

    const feedback = new Feedback({ title, description, category, submitterName, submitterEmail });
    await feedback.save();

    // Run Gemini in background — don't block the response
    (async () => {
      const ai = await analyzeWithGemini(title as string, description as string);
      if (ai) {
        feedback.ai_category = ai.category;
        feedback.ai_sentiment = ai.sentiment;
        feedback.ai_priority = ai.priority_score;
        feedback.ai_summary = ai.summary;
        feedback.ai_tags = ai.tags;
        feedback.ai_processed = true;
        await feedback.save();
      }
    })();

    return res.status(201).json({ success: true, data: feedback, error: null, message: 'Feedback submitted' });
  } catch (err) {
    return res.status(500).json({ success: false, data: null, error: String(err), message: 'Server error' });
  }
}

export async function getAllFeedback(req: Request, res: Response) {
  try {
    const { category, status, sort = 'createdAt', page = 1, limit = 10, search } = req.query;

    const filter: Record<string, unknown> = {};
    if (category) filter['category'] = category;
    if (status) filter['status'] = status;
    if (search) {
      filter['$or'] = [
        { title: { $regex: search, $options: 'i' } },
        { ai_summary: { $regex: search, $options: 'i' } },
      ];
    }

   const sortMap: Record<string, { [key: string]: SortOrder }> = {
  createdAt: { createdAt: -1 },
  priority: { ai_priority: -1 },
  sentiment: { ai_sentiment: 1 },
};

    const sortKey = sort as string;
   const sortOption: { [key: string]: SortOrder } = sortMap[sortKey] ?? { createdAt: -1 };
    const skip = (Number(page) - 1) * Number(limit);

    const [items, total] = await Promise.all([
      Feedback.find(filter).sort(sortOption).skip(skip).limit(Number(limit)),
      Feedback.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: {
        items,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
      error: null,
      message: 'OK',
    });
  } catch (err) {
    return res.status(500).json({ success: false, data: null, error: String(err), message: 'Server error' });
  }
}

export async function getFeedbackById(req: Request, res: Response) {
  try {
    const item = await Feedback.findById(req.params['id']);
    if (!item) {
      return res.status(404).json({ success: false, data: null, error: 'Not found', message: 'Not found' });
    }
    return res.json({ success: true, data: item, error: null, message: 'OK' });
  } catch (err) {
    return res.status(500).json({ success: false, data: null, error: String(err), message: 'Server error' });
  }
}

export async function updateFeedbackStatus(req: Request, res: Response) {
  try {
    const { status } = req.body as { status: string };
    const item = await Feedback.findByIdAndUpdate(
      req.params['id'],
      { status },
      { new: true }
    );
    if (!item) {
      return res.status(404).json({ success: false, data: null, error: 'Not found', message: 'Not found' });
    }
    return res.json({ success: true, data: item, error: null, message: 'Status updated' });
  } catch (err) {
    return res.status(500).json({ success: false, data: null, error: String(err), message: 'Server error' });
  }
}

export async function deleteFeedback(req: Request, res: Response) {
  try {
    const item = await Feedback.findByIdAndDelete(req.params['id']);
    if (!item) {
      return res.status(404).json({ success: false, data: null, error: 'Not found', message: 'Not found' });
    }
    return res.json({ success: true, data: null, error: null, message: 'Deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, data: null, error: String(err), message: 'Server error' });
  }
}

export async function retriggerAnalysis(req: Request, res: Response) {
  try {
    const item = await Feedback.findById(req.params['id']);
    if (!item) {
      return res.status(404).json({ success: false, data: null, error: 'Not found', message: 'Not found' });
    }
    const ai = await analyzeWithGemini(item.title, item.description);
    if (ai) {
      item.ai_category = ai.category;
      item.ai_sentiment = ai.sentiment;
      item.ai_priority = ai.priority_score;
      item.ai_summary = ai.summary;
      item.ai_tags = ai.tags;
      item.ai_processed = true;
      await item.save();
    }
    return res.json({ success: true, data: item, error: null, message: 'AI analysis complete' });
  } catch (err) {
    return res.status(500).json({ success: false, data: null, error: String(err), message: 'Server error' });
  }
}

export async function getAISummary(_req: Request, res: Response) {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recent = await Feedback.find({ createdAt: { $gte: sevenDaysAgo } }).limit(20);
    const summary = await generateWeeklySummary(
      recent.map(f => ({ title: f.title, description: f.description }))
    );
    return res.json({ success: true, data: { summary }, error: null, message: 'OK' });
  } catch (err) {
    return res.status(500).json({ success: false, data: null, error: String(err), message: 'Server error' });
  }
}