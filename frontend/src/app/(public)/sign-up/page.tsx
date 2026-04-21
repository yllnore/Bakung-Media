import AuthLayout from '@/components/auth/AuthLayout';
import SignUpForm from '@/components/auth/SignUpForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create Account | Bakung Media',
  description: 'Create your Bakung Media account to save articles, select favorite categories, and receive updates from us.',
};

export default function SignUpPage() {
  return (
    <AuthLayout
      title="Create your Bakung Media account"
      subtitle="Sign up to save articles, select your favorite categories, and receive updates from Bakung Media."
    >
      <SignUpForm />
    </AuthLayout>
  );
}
