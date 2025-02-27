import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <section className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-4"> CampusReunite</h1>
        <p className="text-muted-foreground mb-8">
          Connecting people with their lost belongings on campus.
        </p>
      </section>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Our Mission</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              CampusReunite was founded with a simple yet powerful mission: to
              help reunite people with their lost belongings on campus. We
              understand how stressful it can be to lose something important,
              which is why we've created this platform to make the recovery
              process easier and more efficient.
            </p>
            <p>
              Our platform serves as a centralized hub where students, faculty,
              and staff can report lost items or submit found items, helping to
              connect the right items with their rightful owners.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal pl-5 space-y-2">
              <li>Report lost items with detailed descriptions</li>
              <li>Submit found items to help others</li>
              <li>Our system helps match lost and found items</li>
              <li>Connect with finders through our secure messaging system</li>
              <li>Arrange for item retrieval and verification</li>
            </ol>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Contact Us</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="flex items-start space-x-4">
              <MapPin className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Campus Location</h3>
                <p className="text-muted-foreground">
                  E Building 216
                  <br />
                  Vishwakarma Institute of Technology
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Mail className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Email</h3>
                <p className="text-muted-foreground">
                  jainsayyam1710@gmail.com
                  <br />
                  help@campusreunite.edu
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Phone className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Phone</h3>
                <p className="text-muted-foreground">
                  7774010008
                  <br />
                  1234567890
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="text-center py-8">
        <p className="text-muted-foreground">
          CampusReunite © {new Date().getFullYear()}. All rights reserved.
        </p>
      </section>
    </div>
  );
}
