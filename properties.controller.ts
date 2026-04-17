import { Router } from 'express';
import { PropertiesService } from './properties.service';
import { authenticate, AuthRequest } from './auth.middleware';
import { authorize } from './roles.guard';
import { CreateListingSchema } from './create-listing.dto';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const properties = await PropertiesService.findAll(req.query as any);
    res.json(properties);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/my-properties', authenticate, async (req: AuthRequest, res) => {
  const properties = await PropertiesService.findMyProperties(req.user!.userId);
  res.json(properties);
});

router.get('/featured', async (req, res) => {
  const properties = await PropertiesService.findFeatured();
  res.json(properties);
});

router.get('/:id', async (req, res) => {
  try {
    const property = await PropertiesService.findOne(req.params.id);
    res.json(property);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
});

router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const validated = CreateListingSchema.parse(req.body);
    const property = await PropertiesService.create(validated, req.user!.userId, req.user!.plan); // Use validated directly
    res.status(201).json(property);
  } catch (error: any) {
    const status = error.message.includes('Limit reached') ? 403 : 400;
    res.status(status).json({ error: error.message });
  }
});

router.patch('/:id/feature', authenticate, async (req: AuthRequest, res) => {
  try {
    const property = await PropertiesService.toggleFeatured(req.params.id, req.user!.userId, req.user!.role, req.user!.plan);
    res.json(property);
  } catch (error: any) {
    res.status(403).json({ error: error.message });
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    await PropertiesService.remove(req.params.id, req.user!.userId, req.user!.role);
    res.status(204).send();
  } catch (error: any) {
    res.status(403).json({ error: error.message });
  }
});

export default router;