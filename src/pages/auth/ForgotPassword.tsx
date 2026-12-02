import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, MailCheck } from 'lucide-react';
import AuthLayout from './AuthLayout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/contexts/ToastContext';

export default function ForgotPassword() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) {
      setError('Email is required');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email');
      return;
    }
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast(error.message, 'error');
    } else {
      setSent(true);
      toast('Password reset link sent to your email', 'success');
    }
  }

  if (sent) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="We've sent you a password reset link"
        footer={
          <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-primary-600 dark:text-primary-400 hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to login
          </Link>
        }
      >
        <div className="flex flex-col items-center text-center py-4">
          <div className="h-16 w-16 rounded-2xl bg-success-50 dark:bg-success-700/20 flex items-center justify-center mb-4">
            <MailCheck className="h-8 w-8 text-success-600 dark:text-success-400" />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
            We've sent a password reset link to
          </p>
          <p className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{email}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Check your inbox and click the link to reset your password. The link will expire in 1 hour.
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot password"
      subtitle="Enter your email to receive a reset link"
      footer={
        <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-primary-600 dark:text-primary-400 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email"
          type="email"
          placeholder="you@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error ?? undefined}
        />
        <Button type="submit" className="w-full" loading={loading}>
          {!loading && <Mail className="h-4 w-4" />}
          Send Reset Link
        </Button>
      </form>
    </AuthLayout>
  );
}
