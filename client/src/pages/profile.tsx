import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Edit, Mail, Phone, School, Building2, BookOpen } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function ProfilePage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/auth");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return <div className="container mx-auto p-6">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  // Get user's initials for avatar fallback
  const getInitials = () => {
    if (user.fullName) {
      return user.fullName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return user.username.substring(0, 2).toUpperCase();
  };

  const personalInfo = [
    { label: "Username", value: user.username },
    { label: "Full Name", value: user.fullName || "Not provided" },
    { label: "Email", value: user.email || "Not provided", icon: <Mail className="h-4 w-4 mr-2" /> },
    { label: "Phone", value: user.phone || "Not provided", icon: <Phone className="h-4 w-4 mr-2" /> },
  ];

  const academicInfo = [
    { label: "Student ID", value: user.studentId || "Not provided", icon: <School className="h-4 w-4 mr-2" /> },
    { label: "Department", value: user.department || "Not provided", icon: <Building2 className="h-4 w-4 mr-2" /> },
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Profile</h1>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-1">
            <Card>
              <CardContent className="pt-6 flex flex-col items-center">
                <Avatar className="h-24 w-24 mb-4">
                  <AvatarImage src={user.avatarUrl || ""} alt={user.username} />
                  <AvatarFallback className="text-xl">{getInitials()}</AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h2 className="text-xl font-semibold">{user.fullName || user.username}</h2>
                  <p className="text-sm text-muted-foreground">{user.username}</p>
                </div>
                <Button variant="outline" className="mt-4 w-full" size="sm">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {user.bio && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Bio</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{user.bio}</p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>
                  Your personal details on CampusReunite
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {personalInfo.map((item, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        {item.icon}
                        <span className="font-medium">{item.label}</span>
                      </div>
                      <span className="text-muted-foreground">{item.value}</span>
                    </div>
                    {index < personalInfo.length - 1 && <Separator className="my-2" />}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Academic Information</CardTitle>
                <CardDescription>
                  Your university details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {academicInfo.map((item, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        {item.icon}
                        <span className="font-medium">{item.label}</span>
                      </div>
                      <span className="text-muted-foreground">{item.value}</span>
                    </div>
                    {index < academicInfo.length - 1 && <Separator className="my-2" />}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Activity Summary</CardTitle>
                <CardDescription>
                  Your activity on CampusReunite
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-4 rounded-lg text-center">
                    <BookOpen className="h-6 w-6 mb-2 mx-auto" />
                    <div className="text-2xl font-bold">0</div>
                    <div className="text-sm text-muted-foreground">Items Reported</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg text-center">
                    <Mail className="h-6 w-6 mb-2 mx-auto" />
                    <div className="text-2xl font-bold">0</div>
                    <div className="text-sm text-muted-foreground">Messages Sent</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}