import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <section className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">About CampusReunite</h1>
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

      {/* Most Commonly Lost Items */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Most Commonly Lost Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4 text-center">
            <div className="flex flex-col items-center">
              <img src="https://i.ibb.co/k5YLYcs/keys.jpg" alt="Keys" className="w-24 h-24 object-cover rounded-md mb-2" />
              <span>Keys</span>
            </div>
            <div className="flex flex-col items-center">
              <img src="https://i.ibb.co/Jd1VMGZ/wallet.jpg" alt="Wallets" className="w-24 h-24 object-cover rounded-md mb-2" />
              <span>Wallets</span>
            </div>
            <div className="flex flex-col items-center">
              <img src="https://i.ibb.co/0rXpYL9/phone.jpg" alt="Phones" className="w-24 h-24 object-cover rounded-md mb-2" />
              <span>Phones</span>
            </div>
            <div className="flex flex-col items-center">
              <img src="https://i.ibb.co/2jW9vV3/laptop.jpg" alt="Laptops" className="w-24 h-24 object-cover rounded-md mb-2" />
              <span>Laptops</span>
            </div>
            <div className="flex flex-col items-center">
              <img src="https://i.ibb.co/SJt6z4P/glasses.jpg" alt="Glasses" className="w-24 h-24 object-cover rounded-md mb-2" />
              <span>Glasses</span>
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
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Most Commonly Lost Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/30 p-4 rounded-lg">
            <div className="grid grid-cols-5 gap-4 text-center">
              <div className="flex flex-col items-center">
                <div className="h-24 w-24 bg-background rounded-lg p-2 flex items-center justify-center mb-2">
                  <img src="https://img.freepik.com/free-vector/house-keys-with-keychain_107791-13246.jpg" alt="Keys" className="max-h-full max-w-full object-contain" />
                </div>
                <span className="text-sm font-medium">Keys</span>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="h-24 w-24 bg-background rounded-lg p-2 flex items-center justify-center mb-2">
                  <img src="https://img.freepik.com/free-vector/realistic-wallet-composition-with-isolated-image-purse-with-credit-cards-banknotes-coins-illustration_1284-65000.jpg" alt="Wallets" className="max-h-full max-w-full object-contain" />
                </div>
                <span className="text-sm font-medium">Wallets</span>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="h-24 w-24 bg-background rounded-lg p-2 flex items-center justify-center mb-2">
                  <img src="https://img.freepik.com/free-vector/realistic-smartphone-device_52683-29765.jpg" alt="Phones" className="max-h-full max-w-full object-contain" />
                </div>
                <span className="text-sm font-medium">Phones</span>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="h-24 w-24 bg-background rounded-lg p-2 flex items-center justify-center mb-2">
                  <img src="https://img.freepik.com/free-vector/realistic-front-view-laptop-mockup_52683-35583.jpg" alt="Laptops" className="max-h-full max-w-full object-contain" />
                </div>
                <span className="text-sm font-medium">Laptops</span>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="h-24 w-24 bg-background rounded-lg p-2 flex items-center justify-center mb-2">
                  <img src="https://img.freepik.com/free-vector/realistic-books-arrangement_23-2148883762.jpg" alt="Books" className="max-h-full max-w-full object-contain" />
                </div>
                <span className="text-sm font-medium">Glasses</span>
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