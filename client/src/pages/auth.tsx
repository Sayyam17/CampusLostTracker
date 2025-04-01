import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, type InsertUser } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { 
  Loader2, 
  UserPlus, 
  LogIn, 
  Mail, 
  Key, 
  User, 
  Phone, 
  School, 
  Building2, 
  FileText 
} from "lucide-react";

type LoginData = Pick<InsertUser, "username" | "password">;

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { user, loginMutation, registerMutation } = useAuth();

  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const loginForm = useForm<LoginData>({
    resolver: zodResolver(
      insertUserSchema.pick({ username: true, password: true }),
    ),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      email: "",
      fullName: "",
      phone: "",
      studentId: "",
      department: "",
      bio: "",
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 p-4">
        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold">Welcome to CampusReunite!</h1>
            <p className="text-muted-foreground mt-2">
              Join our community to help reunite lost items with their owners.
            </p>
          </div>

          <Card>
            <CardContent className="p-6">
              <Tabs defaultValue="login">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="register">Register</TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="mt-4">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-medium">Sign In to Your Account</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Enter your credentials to access your account
                    </p>
                  </div>
                  
                  <Form {...loginForm}>
                    <form
                      onSubmit={loginForm.handleSubmit((data) =>
                        loginMutation.mutate(data),
                      )}
                      className="space-y-4"
                    >
                      <FormField
                        control={loginForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center">
                              <User className="h-4 w-4 mr-2 text-muted-foreground" />
                              Username
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your username" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center">
                              <Key className="h-4 w-4 mr-2 text-muted-foreground" />
                              Password
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="password" 
                                placeholder="Enter your password"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex items-center justify-between pt-2">
                        <div className="text-sm">
                          <Button variant="link" className="p-0 h-auto" onClick={(e) => e.preventDefault()}>
                            Forgot password?
                          </Button>
                        </div>
                      </div>
                      
                      <Button
                        type="submit"
                        className="w-full mt-6"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Signing in...
                          </>
                        ) : (
                          <>
                            <LogIn className="mr-2 h-4 w-4" />
                            Sign In
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>

                <TabsContent value="register" className="mt-4">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-medium">Create Your Account</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Join our campus community to help reunite lost items
                    </p>
                  </div>
                  
                  <Form {...registerForm}>
                    <form
                      onSubmit={registerForm.handleSubmit((data) =>
                        registerMutation.mutate(data),
                      )}
                      className="space-y-6"
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium flex items-center">
                          <User className="mr-2 h-4 w-4 text-primary" />
                          Account Information
                        </h4>
                        <Separator className="my-2" />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={registerForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Username *</FormLabel>
                              <FormControl>
                                <Input placeholder="Choose a username" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registerForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Password *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="password" 
                                  placeholder="Create a secure password"
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-sm font-medium flex items-center">
                          <Mail className="mr-2 h-4 w-4 text-primary" />
                          Contact Information
                        </h4>
                        <Separator className="my-2" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={registerForm.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter your full name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registerForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input 
                                  type="email" 
                                  placeholder="your.email@example.com"
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={registerForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center">
                              <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                              Phone Number
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your phone number (optional)" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-1">
                        <h4 className="text-sm font-medium flex items-center">
                          <School className="mr-2 h-4 w-4 text-primary" /> 
                          Academic Information
                        </h4>
                        <Separator className="my-2" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={registerForm.control}
                          name="studentId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Student ID</FormLabel>
                              <FormControl>
                                <Input placeholder="Your student ID number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registerForm.control}
                          name="department"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Department</FormLabel>
                              <FormControl>
                                <Input placeholder="Your department or faculty" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={registerForm.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center">
                              <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                              Bio
                            </FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Tell us a little about yourself (optional)" 
                                className="resize-none" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="pt-2">
                        <Button
                          type="submit"
                          className="w-full"
                          disabled={registerMutation.isPending}
                        >
                          {registerMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Creating account...
                            </>
                          ) : (
                            <>
                              <UserPlus className="mr-2 h-4 w-4" />
                              Create Account
                            </>
                          )}
                        </Button>
                      </div>
                      
                      <div className="text-center text-sm text-muted-foreground mt-4">
                        By creating an account, you agree to our <br/>
                        <Button variant="link" className="p-0 h-auto" onClick={(e) => e.preventDefault()}>
                          Terms of Service
                        </Button> and <Button variant="link" className="p-0 h-auto" onClick={(e) => e.preventDefault()}>
                          Privacy Policy
                        </Button>
                      </div>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="hidden md:block">
          <Card className="h-full bg-gradient-to-br from-primary/10 to-background border-0 shadow-lg">
            <CardContent className="flex flex-col justify-center h-full p-8">
              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-3">CampusReunite</h2>
                <p className="text-muted-foreground">
                  The #1 platform for reuniting students with their lost belongings
                </p>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <span className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground mr-3">1</span>
                    Why Join Us?
                  </h3>
                  <ul className="space-y-3 pl-12">
                    <li className="flex items-start">
                      <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center mr-2 mt-0.5">
                        <span className="h-2 w-2 rounded-full bg-primary"></span>
                      </div>
                      <span className="text-sm">Report lost items and track their status</span>
                    </li>
                    <li className="flex items-start">
                      <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center mr-2 mt-0.5">
                        <span className="h-2 w-2 rounded-full bg-primary"></span>
                      </div>
                      <span className="text-sm">Connect with people who found your belongings</span>
                    </li>
                    <li className="flex items-start">
                      <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center mr-2 mt-0.5">
                        <span className="h-2 w-2 rounded-full bg-primary"></span>
                      </div>
                      <span className="text-sm">Get notified instantly through our messaging system</span>
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <span className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground mr-3">2</span>
                    How It Works
                  </h3>
                  <ul className="space-y-3 pl-12">
                    <li className="flex items-start">
                      <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center mr-2 mt-0.5">
                        <span className="h-2 w-2 rounded-full bg-primary"></span>
                      </div>
                      <span className="text-sm">Create an account to report items or search the database</span>
                    </li>
                    <li className="flex items-start">
                      <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center mr-2 mt-0.5">
                        <span className="h-2 w-2 rounded-full bg-primary"></span>
                      </div>
                      <span className="text-sm">Provide detailed descriptions to improve match rates</span>
                    </li>
                    <li className="flex items-start">
                      <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center mr-2 mt-0.5">
                        <span className="h-2 w-2 rounded-full bg-primary"></span>
                      </div>
                      <span className="text-sm">Arrange safe meetups on campus to retrieve your items</span>
                    </li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-auto pt-8">
                <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
                  <p className="text-sm italic">
                    "CampusReunite has helped thousands of students recover their lost items across 
                    university campuses nationwide. Join our community today!"
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}