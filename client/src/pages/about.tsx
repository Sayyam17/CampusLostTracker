import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-8">
      {/* Page Title */}
      <section className="py-8 bg-muted rounded-lg text-center">
        <h1 className="text-3xl md:text-5xl font-bold animate__animated animate__lightSpeedInLeft">Reconnect with Your Belongings</h1>
      </section>

      <section className="text-center max-w-3xl mx-auto">
        <h1 className="text-5xl font-bold mb-4 animate__animated animate__lightSpeedInRight">CampusReunite</h1>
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
              <img src="https://images.pexels.com/photos/333837/pexels-photo-333837.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Keys" className="w-40 h-40 object-cover rounded-md mb-2" />
              <span>Keys</span>
            </div>

            <div className="flex flex-col items-center">
              <img src="https://i.etsystatic.com/36437624/r/il/7a12b5/3980762546/il_fullxfull.3980762546_go04.jpg" alt="Wallets" className="w-40 h-40 object-cover rounded-md mb-2" />
              <span>Wallets</span>
            </div>
            <div className="flex flex-col items-center">
              <img src="https://c0.lestechnophiles.com/images.frandroid.com/wp-content/uploads/2022/03/iphone-14-pro-trailer-apple-1-31-screenshot.jpg?resize=1600,900&key=3b640383&watermark" alt="Phones" className="w-40 h-40 object-cover rounded-md mb-2" />
              <span>Phones</span>
            </div>
            <div className="flex flex-col items-center">
              <img src="https://img.freepik.com/premium-photo/sleek-stainless-steel-water-bottle-illuminated-against-dark-background_658005-34594.jpg" alt="Bottles" className="w-40 h-40 object-cover rounded-md mb-2" />
              <span>Bottles</span>
            </div>
            <div className="flex flex-col items-center">
              <img src="https://png.pngtree.com/background/20230518/original/pngtree-pair-of-black-glasses-resting-on-a-dark-surface-picture-image_2649553.jpg" alt="Glasses" className="w-40 h-40 object-cover rounded-md mb-2" />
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
                  E Building -216 <br />
                  Vishwakarma Institute of Technology<br />
                  Pune, Maharashtra, India
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <Mail className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Email</h3>
                <p className="text-muted-foreground">
                  jainsayyam1710@gmail.com<br />
                
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <Phone className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Phone</h3>
                <p className="text-muted-foreground">
                  7774010008<br />
                  8446632631
                  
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