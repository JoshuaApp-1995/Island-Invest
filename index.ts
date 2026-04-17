import { Router } from 'express';
import { authenticate, AuthRequest } from './auth.middleware';
import { authorize } from './roles.guard';
import { AuthService } from './auth.service';
import propertyRouter from './properties.controller';
import contentRouter from './content.controller';
import { RegisterDto, LoginDto } from './dto/auth.dto'; // Import DTOs for type safety
import { Plan } from '@prisma/client'; // Import Plan enum for subscription routes

const router = Router();

// Auth Routes
router.post('/auth/register', async (req, res, next) => {
  try {
    const result = await AuthService.register(req.body as RegisterDto); // Cast req.body for type safety
    res.status(201).json(result);
  } catch (e) { next(e); }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const result = await AuthService.login(req.body as LoginDto); // Cast req.body for type safety
    res.json(result);
  } catch (e) { next(e); }
});

router.get('/auth/me', authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await AuthService.getMe(req.user!.userId);
    res.json(user); // frontend DashboardPage expects data.user or direct user depending on useSWR usage
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
});

// SaaS Subscription Routes (Stripe Mock)
router.post('/subscriptions/checkout', authenticate, async (req: any, res) => {
  const { plan } = req.body; // e.g., 'PRO' or 'PREMIUM'
  // In production, you would call Stripe here:
  // const session = await stripe.checkout.sessions.create({...})
  res.json({ url: `https://checkout.stripe.com/mock-session-for-${plan}` });
});

// Mount Property Routes
router.use('/properties', propertyRouter);

// CMS Content Routes
router.use('/content', contentRouter);

export default router;