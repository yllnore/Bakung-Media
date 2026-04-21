import AuthLayout from '@/components/auth/AuthLayout';
import SignInForm from '@/components/auth/SignInForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In | Bakung Media',
  description: 'Sign in to your Bakung Media account to save articles, manage preferences, and get a personalized reading experience.',
};

export default function SignInPage() {
  return (
    <AuthLayout
      title="Sign In to Bakung Media"
      subtitle="Sign in to save articles, manage your news preferences, and get a more personalized reading experience."
    >
      <SignInForm />
    </AuthLayout>
  );
}
