import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { trpc } from '@/utils/trpc';
import { useState } from 'react';
import type { SignUpInput, SignUpResponse } from '../../../server/src/schema';

export function SignUpForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<SignUpResponse | null>(null);
  
  const [formData, setFormData] = useState<SignUpInput>({
    email: '',
    password: '',
    first_name: '',
    last_name: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResponse(null);
    
    try {
      const result = await trpc.signUp.mutate(formData);
      setResponse(result);
      
      if (result.success) {
        // Reset form on success
        setFormData({
          email: '',
          password: '',
          first_name: '',
          last_name: ''
        });
      }
    } catch (error) {
      console.error('Sign up failed:', error);
      setResponse({
        success: false,
        message: 'An error occurred during sign up. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof SignUpInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev: SignUpInput) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
        <CardDescription>
          Sign up to get started with your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name">First Name</Label>
              <Input
                id="first_name"
                type="text"
                value={formData.first_name}
                onChange={handleInputChange('first_name')}
                placeholder="John"
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                type="text"
                value={formData.last_name}
                onChange={handleInputChange('last_name')}
                placeholder="Doe"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange('email')}
              placeholder="john.doe@example.com"
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange('password')}
              placeholder="Enter your password"
              required
              disabled={isLoading}
            />
            <p className="text-sm text-gray-500">
              Password must be at least 8 characters long
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        {response && (
          <div className="mt-4">
            <Alert variant={response.success ? 'default' : 'destructive'}>
              <AlertDescription>
                {response.message}
                {response.success && response.user && (
                  <div className="mt-2">
                    <p className="font-semibold">Welcome, {response.user.first_name} {response.user.last_name}!</p>
                    <p className="text-sm text-gray-600">Account created on {response.user.created_at.toLocaleDateString()}</p>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
}