import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { Briefcase, User, Check } from "lucide-react";

// Form schemas
const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Senhas não coincidem",
  path: ["confirmPassword"],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { user, loginMutation, registerMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("login");

  // Redirect if already logged in (after hooks to avoid rule violation)
  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  // Login form
  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Register form
  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      name: "",
      userType: "professional",
      phone: "",
      cpf: "",
    },
  });

  const handleLogin = async (data: LoginFormData) => {
    try {
      await loginMutation.mutateAsync({
        name: data.email, // Using email as username for now
        password: data.password,
      });
    } catch (error) {
      // Error is handled by the mutation's onError callback
    }
  };

  const handleRegister = async (data: RegisterFormData) => {
    try {
      const { confirmPassword, ...userData } = data;
      await registerMutation.mutateAsync(userData);
    } catch (error) {
      // Error is handled by the mutation's onError callback
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Forms */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          {/* Logo and Brand */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--befy-primary)' }}>
              Befy
            </h1>
            <p className="text-gray-600">Marketplace de Beleza</p>
          </div>

          {/* Auth Forms */}
          <Card className="shadow-lg">
            <CardContent className="p-8">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login" data-testid="tab-login">Entrar</TabsTrigger>
                  <TabsTrigger value="register" data-testid="tab-register">Cadastrar</TabsTrigger>
                </TabsList>

                {/* Login Form */}
                <TabsContent value="login">
                  <CardHeader className="p-0 mb-6">
                    <CardTitle className="text-2xl font-semibold text-gray-800">
                      Entrar na sua conta
                    </CardTitle>
                  </CardHeader>

                  <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                    <div>
                      <Label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-2">
                        E-mail
                      </Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="seu@email.com"
                        className="befy-input"
                        data-testid="input-login-email"
                        {...loginForm.register("email")}
                      />
                      {loginForm.formState.errors.email && (
                        <p className="text-sm text-red-600 mt-1">{loginForm.formState.errors.email.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="login-password" className="block text-sm font-medium text-gray-700 mb-2">
                        Senha
                      </Label>
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        className="befy-input"
                        data-testid="input-login-password"
                        {...loginForm.register("password")}
                      />
                      {loginForm.formState.errors.password && (
                        <p className="text-sm text-red-600 mt-1">{loginForm.formState.errors.password.message}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-6">
                      <label className="flex items-center">
                        <Checkbox />
                        <span className="ml-2 text-sm text-gray-600">Lembrar de mim</span>
                      </label>
                      <a href="#" className="text-sm hover:underline" style={{ color: 'var(--befy-primary)' }}>
                        Esqueceu a senha?
                      </a>
                    </div>

                    <Button
                      type="submit"
                      className="w-full mt-6 befy-button-primary"
                      disabled={loginMutation.isPending}
                      data-testid="button-login"
                    >
                      {loginMutation.isPending ? "Entrando..." : "Entrar"}
                    </Button>
                  </form>
                </TabsContent>

                {/* Register Form */}
                <TabsContent value="register">
                  <CardHeader className="p-0 mb-6">
                    <CardTitle className="text-2xl font-semibold text-gray-800">
                      Criar conta
                    </CardTitle>
                  </CardHeader>

                  <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                    {/* User Type Selection */}
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-3">Tipo de usuário</Label>
                      <RadioGroup
                        value={registerForm.watch("userType")}
                        onValueChange={(value) => registerForm.setValue("userType", value as "professional" | "client")}
                        className="grid grid-cols-2 gap-3"
                      >
                        <Label
                          htmlFor="professional"
                          className="flex flex-col items-center p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                          data-testid="option-professional"
                        >
                          <RadioGroupItem value="professional" id="professional" className="sr-only" />
                          <Briefcase className="w-6 h-6 mb-1" style={{ color: 'var(--befy-primary)' }} />
                          <span className="text-sm font-medium">Profissional</span>
                        </Label>
                        <Label
                          htmlFor="client"
                          className="flex flex-col items-center p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                          data-testid="option-client"
                        >
                          <RadioGroupItem value="client" id="client" className="sr-only" />
                          <User className="w-6 h-6 mb-1" style={{ color: 'var(--befy-primary)' }} />
                          <span className="text-sm font-medium">Cliente</span>
                        </Label>
                      </RadioGroup>
                    </div>

                    <div>
                      <Label htmlFor="register-name" className="block text-sm font-medium text-gray-700 mb-2">
                        Nome completo
                      </Label>
                      <Input
                        id="register-name"
                        type="text"
                        placeholder="Seu nome"
                        className="befy-input"
                        data-testid="input-register-name"
                        {...registerForm.register("name")}
                      />
                      {registerForm.formState.errors.name && (
                        <p className="text-sm text-red-600 mt-1">{registerForm.formState.errors.name.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="register-email" className="block text-sm font-medium text-gray-700 mb-2">
                        E-mail
                      </Label>
                      <Input
                        id="register-email"
                        type="email"
                        placeholder="seu@email.com"
                        className="befy-input"
                        data-testid="input-register-email"
                        {...registerForm.register("email")}
                      />
                      {registerForm.formState.errors.email && (
                        <p className="text-sm text-red-600 mt-1">{registerForm.formState.errors.email.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="register-password" className="block text-sm font-medium text-gray-700 mb-2">
                        Senha
                      </Label>
                      <Input
                        id="register-password"
                        type="password"
                        placeholder="••••••••"
                        className="befy-input"
                        data-testid="input-register-password"
                        {...registerForm.register("password")}
                      />
                      {registerForm.formState.errors.password && (
                        <p className="text-sm text-red-600 mt-1">{registerForm.formState.errors.password.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="register-confirm-password" className="block text-sm font-medium text-gray-700 mb-2">
                        Confirmar senha
                      </Label>
                      <Input
                        id="register-confirm-password"
                        type="password"
                        placeholder="••••••••"
                        className="befy-input"
                        data-testid="input-register-confirm-password"
                        {...registerForm.register("confirmPassword")}
                      />
                      {registerForm.formState.errors.confirmPassword && (
                        <p className="text-sm text-red-600 mt-1">{registerForm.formState.errors.confirmPassword.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full mt-6 befy-button-primary"
                      disabled={registerMutation.isPending}
                      data-testid="button-register"
                    >
                      {registerMutation.isPending ? "Criando conta..." : "Criar conta"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right side - Hero Section */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-[#FF6B6B] to-[#E55555]">
        <div className="flex flex-col justify-center items-center text-white p-12">
          <div className="max-w-md text-center">
            <h2 className="text-4xl font-bold mb-4">Conecte-se com beleza</h2>
            <p className="text-xl mb-8 text-[#FFB5B5]">
              Plataforma completa para profissionais de beleza gerenciarem seus serviços e agendamentos
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Check className="w-6 h-6" />
                <span>Gestão completa de agendamentos</span>
              </div>
              <div className="flex items-center space-x-3">
                <Check className="w-6 h-6" />
                <span>Catálogo digital de serviços</span>
              </div>
              <div className="flex items-center space-x-3">
                <Check className="w-6 h-6" />
                <span>Controle de expediente flexível</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
