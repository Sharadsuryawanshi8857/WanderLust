import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Briefcase,
  Heart,
  Lock,
  MessageSquare,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { Avatar, Badge, Button, Card, Input } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { normalizeReview, useStays } from '@/context/StayContext';
import { reviewService } from '@/services/reviewService';
import { formatDate } from '@/utils/formatters';

export default function ProfilePage() {
  const { user, isHost, updateProfile, changePassword } = useAuth();
  const { bookings, wishlistIds } = useStays();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [myReviews, setMyReviews] = useState([]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setLocation(user.location || '');
      setBio(user.bio || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadReviews() {
      try {
        const docs = await reviewService.getMyReviews();
        if (active) setMyReviews(docs.map(normalizeReview));
      } catch {
        // Ignore if unreachable
      }
    }
    loadReviews();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }

    setIsSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        location: location.trim(),
        bio: bio.trim(),
      });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setIsSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to update password.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleDeleteMyReview = async (reviewId) => {
    try {
      await reviewService.deleteReview(reviewId);
      setMyReviews((prev) => prev.filter((r) => r.id !== reviewId));
      toast.success('Review deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete review.');
    }
  };

  return (
    <div className="container-app space-y-8 py-8 sm:py-10">
      <div>
        <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
          Profile &amp; User Dashboard
        </h1>
        <p className="mt-1 text-sm text-sand-500">
          Manage your personal details, security, saved stays, bookings, and reviews.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Summary Card */}
        <div className="space-y-4 lg:col-span-4">
          <Card className="space-y-4 text-center">
            <div className="flex justify-center">
              <Avatar name={user?.name} src={user?.avatar} size="lg" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-pine-900">
                {user?.name}
              </h2>
              <p className="text-sm text-sand-500">{user?.email}</p>
              <div className="mt-2 flex justify-center gap-2">
                <Badge variant={isHost ? 'pine' : 'brand'} className="capitalize">
                  {user?.role} account
                </Badge>
                <Badge variant="success">
                  <ShieldCheck className="h-3 w-3" /> Verified
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 border-t border-sand-100 pt-4 text-left">
              <Link
                to="/bookings"
                className="rounded-xl border border-sand-200 p-3 transition hover:bg-sand-50"
              >
                <Briefcase className="h-4 w-4 text-pine-700" />
                <p className="mt-2 text-lg font-bold text-sand-900 tabular-nums">
                  {bookings.length}
                </p>
                <p className="text-[11px] text-sand-500">Bookings</p>
              </Link>
              <Link
                to="/wishlist"
                className="rounded-xl border border-sand-200 p-3 transition hover:bg-sand-50"
              >
                <Heart className="h-4 w-4 text-brand-500" />
                <p className="mt-2 text-lg font-bold text-sand-900 tabular-nums">
                  {wishlistIds.length}
                </p>
                <p className="text-[11px] text-sand-500">Saved</p>
              </Link>
              <div className="rounded-xl border border-sand-200 p-3">
                <MessageSquare className="h-4 w-4 text-pine-700" />
                <p className="mt-2 text-lg font-bold text-sand-900 tabular-nums">
                  {myReviews.length}
                </p>
                <p className="text-[11px] text-sand-500">Reviews</p>
              </div>
            </div>
          </Card>

          {/* My Reviews Summary */}
          <Card className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-pine-900">
              My Published Reviews
            </h3>
            {myReviews.length > 0 ? (
              <div className="space-y-3">
                {myReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="space-y-1.5 rounded-xl border border-sand-200 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={rev.property ? `/properties/${rev.property.id}` : '/listings'}
                        className="text-sm font-semibold text-pine-900 hover:text-brand-600"
                      >
                        {rev.property?.title || 'Property'}
                      </Link>
                      <span className="inline-flex items-center gap-1 text-xs font-bold">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {rev.rating}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-sand-600">
                      {rev.comment}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-[11px] text-sand-400">
                      <span>{formatDate(rev.createdAt)}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteMyReview(rev.id)}
                        className="inline-flex items-center gap-1 font-medium text-status-danger hover:underline"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-sand-500">
                You haven&apos;t reviewed any stays yet. Reviews unlock after a completed booking.
              </p>
            )}
          </Card>
        </div>

        {/* Right Edit Forms */}
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <form onSubmit={handleSave} className="space-y-5">
              <h2 className="font-display text-xl font-semibold text-pine-900">
                Personal Information
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  label="Email Address"
                  value={user?.email || ''}
                  disabled
                  helperText="Email is tied to your verified account."
                />
                <Input
                  label="Phone Number"
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Input
                  label="City / Country"
                  placeholder="Mumbai, India"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-bio"
                  className="block text-xs font-semibold uppercase tracking-wider text-sand-700"
                >
                  About You
                </label>
                <textarea
                  id="profile-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-sand-300 bg-white p-3.5 text-sm text-sand-900 focus:border-pine-700 focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" isLoading={isSavingProfile}>
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <form onSubmit={handlePasswordChange} className="space-y-5">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-pine-700" />
                <h2 className="font-display text-xl font-semibold text-pine-900">
                  Change Password
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Current Password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <Input
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="secondary"
                  isLoading={isSavingPassword}
                >
                  Update Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
