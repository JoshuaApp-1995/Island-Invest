import { Router } from 'express';
import { ContentService } from './content.service';
import { authenticate } from './auth.middleware';
import { authorize } from './roles.guard';
import { Role } from '@prisma/client'; // Import Role enum

const router = Router();

// Public content fetch
router.get('/:key', async (req, res) => {
  try {
    const content = await ContentService.getByKey(req.params.key);
    res.json(content);
  } catch (error: any) {
    res.status(404).json({ error: 'Content not found' });
  }
});

// Admin management
router.get('/', authenticate, authorize([Role.ADMIN]), async (req, res) => {
  const content = await ContentService.getAll();
  res.json(content);
});

router.post('/', authenticate, authorize([Role.ADMIN]), async (req, res) => {
  const { key, value } = req.body;
  if (!key || value === undefined) {
    return res.status(400).json({ error: 'Key and value are required' });
  }
  const updated = await ContentService.upsert(key, value);
  res.json(updated);
});

export default router;