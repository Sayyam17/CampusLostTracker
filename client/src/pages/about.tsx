import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-8">
      {/* Hero Section with Image */}
      <div className="relative h-80 rounded-xl overflow-hidden mb-12">
        <img 
          src="/attached_assets/lost-and-found-office-website-landing-page-vector-34484458.jpg" 
          alt="CampusReunite Lost and Found Service" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-background/40 flex items-center">
          <div className="px-8 max-w-2xl">
            <h1 className="text-4xl font-bold mb-4">About CampusReunite</h1>
            <p className="text-lg">
              Connecting people with their lost belongings on campus.
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Our Mission</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg overflow-hidden mb-4">
              <img 
                src="https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&auto=format&fit=crop&w=750&q=80" 
                alt="Happy students reconnected with their belongings" 
                className="w-full h-48 object-cover"
              />
            </div>
            <p>
              CampusReunite was founded with a simple yet powerful mission: to help reunite people with their lost belongings on campus. 
              We understand how stressful it can be to lose something important, which is why we've created this platform to make the 
              recovery process easier and more efficient.
            </p>
            <p>
              Our platform serves as a centralized hub where students, faculty, and staff can report lost items or submit found items, 
              helping to connect the right items with their rightful owners.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg overflow-hidden mb-4">
              <img 
                src="https://images.unsplash.com/photo-1517842645767-c639042777db?ixlib=rb-4.0.3&auto=format&fit=crop&w=750&q=80" 
                alt="Lost and Found Process" 
                className="w-full h-48 object-cover"
              />
            </div>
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

      {/* Common Lost Items Section */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Most Commonly Lost Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="rounded-lg overflow-hidden mb-2 h-32">
                <img 
                  src="https://images.unsplash.com/photo-1631979548509-12cf2eaeb177?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80" 
                  alt="Phones and Devices" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Phones & Devices</p>
            </div>
            <div className="text-center">
              <div className="rounded-lg overflow-hidden mb-2 h-32">
                <img 
                  src="https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80" 
                  alt="Headphones and Earbuds" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Headphones</p>
            </div>
            <div className="text-center">
              <div className="rounded-lg overflow-hidden mb-2 h-32">
                <img 
                  src="https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80" 
                  alt="Water Bottles" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Water Bottles</p>
            </div>
            <div className="text-center">
              <div className="rounded-lg overflow-hidden mb-2 h-32">
                <img 
                  src="https://images.unsplash.com/photo-1606170034762-cfe88222388c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80" 
                  alt="ID Cards" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">ID Cards</p>
            </div>
          </div>
        </CardContent>
      </Card>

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
                  Student Center, Room 101<br />
                  University Campus
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Mail className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Email</h3>
                <p className="text-muted-foreground">
                  support@campusreunite.edu<br />
                  help@campusreunite.edu
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Phone className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Phone</h3>
                <p className="text-muted-foreground">
                  (555) 123-4567<br />
                  Mon-Fri: 9AM-5PM
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-lg overflow-hidden h-48">
            <img 
              src="https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
              alt="University Campus Map" 
              className="w-full h-full object-cover"
            />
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