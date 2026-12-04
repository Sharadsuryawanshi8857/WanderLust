import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { BrandLogo, Button, Card, Input } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const performLogin = async (credentials) => {
    setIsSubmitting(true);
    try {
      const loggedUser = await login(credentials);
      toast.success(`Welcome back, ${loggedUser.name}!`);
      navigate(loggedUser.role === 'host' ? '/host' : redirectTo, {
        replace: true,
      });
    } catch (err) {
      toast.error(err.message || 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await performLogin({ email, password });
  };

  const handleSeededLogin = async (role) => {
    const credentials =
      role === 'host'
        ? { email: 'aarav@wanderlust.app', password: 'Password123!' }
        : { email: 'maya@wanderlust.app', password: 'Password123!' };

    setEmail(credentials.email);
    setPassword(credentials.password);
    await performLogin(credentials);
  };

  return (
    <div className="container-app flex min-h-[78vh] items-center justify-center py-12">
      <Card className="w-full max-w-md space-y-6 p-7 sm:p-8">
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="font-display text-2xl font-semibold text-pine-900">
            Welcome back
          </h1>
          <p className="text-sm text-sand-500">
            Sign in to manage your trips, wishlist, and stays.
          </p>
        </div>

        {/* Seeded Backend Test Accounts */}
        <div className="space-y-2.5 rounded-2xl border border-sand-200 bg-sand-50 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-pine-900">
            <Sparkles className="h-3.5 w-3.5 text-brand-500" />
            Seeded API Accounts (requires <code className="font-mono">npm run seed</code>)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={() => handleSeededLogin('guest')}
            >
              Seeded Guest
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => handleSeededLogin('host')}
            >
              Seeded Host
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email}
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.password}
          />
          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            Log in
          </Button>
        </form>

        <p className="text-center text-sm text-sand-600">
          New to Wanderlust?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
