import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, Mail, User } from 'lucide-react';
import { BrandLogo, Button, Card, Input } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('guest');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const newUser = await register({ name, email, password, role });
      toast.success(`Account created! Welcome to Wanderlust, ${newUser.name}.`);
      navigate(role === 'host' ? '/host' : '/');
    } catch (err) {
      toast.error(err.message || 'Could not create account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-app flex min-h-[78vh] items-center justify-center py-12">
      <Card className="w-full max-w-md space-y-6 p-7 sm:p-8">
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="font-display text-2xl font-semibold text-pine-900">
            Create your account
          </h1>
          <p className="text-sm text-sand-500">
            Discover stays or welcome travelers as a host.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Maya Lin"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<User className="h-4 w-4" />}
            error={errors.name}
          />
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
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.password}
          />

          {/* Role Selection */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-sand-700">
              Account Role
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'guest', title: 'Guest', subtitle: 'Book stays & save trips' },
                { id: 'host', title: 'Host', subtitle: 'List & manage properties' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setRole(option.id)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    role === option.id
                      ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500'
                      : 'border-sand-200 bg-white hover:border-sand-300'
                  }`}
                >
                  <p className="text-sm font-semibold text-pine-900">{option.title}</p>
                  <p className="text-xs text-sand-500">{option.subtitle}</p>
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-sand-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
