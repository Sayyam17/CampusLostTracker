import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone, Heart, Shield, Search, MessageCircle, RefreshCw } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-r from-primary/10 to-secondary/20 rounded-lg text-center">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent mb-4">Reconnect with Your Belongings</h1>
        <p className="text-xl max-w-2xl mx-auto text-foreground/80">
          The modern solution for campus lost and found
        </p>
      </section>

      <section className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">CampusReunite</h1>
        <p className="text-muted-foreground mb-8 text-lg">
          Connecting people with their lost belongings through technology and community.
        </p>
      </section>

      {/* Key Features */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-medium text-lg mb-2">Secure Platform</h3>
            <p className="text-sm text-muted-foreground">
              Your data and communications are protected with our secure system
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-medium text-lg mb-2">Smart Matching</h3>
            <p className="text-sm text-muted-foreground">
              AI-powered matching algorithms to connect lost items with their owners
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-medium text-lg mb-2">Integrated Chat</h3>
            <p className="text-sm text-muted-foreground">
              Easy communication between item finders and owners
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-medium text-lg mb-2">Real-time Updates</h3>
            <p className="text-sm text-muted-foreground">
              Get notifications when your item is found or matched
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="border-primary/20">
          <CardHeader className="bg-primary/5 border-b border-primary/20">
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              Our Mission
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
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

        <Card className="border-primary/20">
          <CardHeader className="bg-primary/5 border-b border-primary/20">
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-primary" />
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <ol className="space-y-4">
              <li className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">1</div>
                <span>Report lost items or register found items with detailed descriptions and photos</span>
              </li>
              <li className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">2</div>
                <span>Our AI-powered system matches similar items based on descriptions, locations, and times</span>
              </li>
              <li className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">3</div>
                <span>Receive notifications when potential matches are found</span>
              </li>
              <li className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">4</div>
                <span>Connect with finders/owners through our secure messaging system</span>
              </li>
              <li className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">5</div>
                <span>Arrange for item retrieval and verification</span>
              </li>
            </ol>
          </CardContent>
        </Card>
      </div>

      {/* Most Commonly Lost Items */}
      <Card className="mt-8 border-primary/20">
        <CardHeader className="bg-primary/5 border-b border-primary/20">
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Most Commonly Lost Items
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 text-center">
            <Card className="overflow-hidden border-primary/10 hover:border-primary/30 transition-colors">
              <div className="aspect-square relative">
                <img src="https://images.pexels.com/photos/333837/pexels-photo-333837.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Keys" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end justify-center p-3">
                  <span className="text-white font-medium">Keys</span>
                </div>
              </div>
            </Card>

            <Card className="overflow-hidden border-primary/10 hover:border-primary/30 transition-colors">
              <div className="aspect-square relative">
                <img src="https://i.etsystatic.com/36437624/r/il/7a12b5/3980762546/il_fullxfull.3980762546_go04.jpg" alt="Wallets" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end justify-center p-3">
                  <span className="text-white font-medium">Wallets</span>
                </div>
              </div>
            </Card>
            
            <Card className="overflow-hidden border-primary/10 hover:border-primary/30 transition-colors">
              <div className="aspect-square relative">
                <img src="https://c0.lestechnophiles.com/images.frandroid.com/wp-content/uploads/2022/03/iphone-14-pro-trailer-apple-1-31-screenshot.jpg?resize=1600,900&key=3b640383&watermark" alt="Phones" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end justify-center p-3">
                  <span className="text-white font-medium">Phones</span>
                </div>
              </div>
            </Card>
            
            <Card className="overflow-hidden border-primary/10 hover:border-primary/30 transition-colors">
              <div className="aspect-square relative">
                <img src="https://img.freepik.com/premium-photo/sleek-stainless-steel-water-bottle-illuminated-against-dark-background_658005-34594.jpg" alt="Bottles" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end justify-center p-3">
                  <span className="text-white font-medium">Bottles</span>
                </div>
              </div>
            </Card>
            
            <Card className="overflow-hidden border-primary/10 hover:border-primary/30 transition-colors">
              <div className="aspect-square relative">
                <img src="https://png.pngtree.com/background/20230518/original/pngtree-pair-of-black-glasses-resting-on-a-dark-surface-picture-image_2649553.jpg" alt="Glasses" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end justify-center p-3">
                  <span className="text-white font-medium">Glasses</span>
                </div>
              </div>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-8 border-primary/20">
        <CardHeader className="bg-primary/5 border-b border-primary/20">
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Contact Us
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-medium mb-2">Campus Location</h3>
                  <p className="text-sm text-muted-foreground">
                    E Building -216 <br />
                    Vishwakarma Institute of Technology<br />
                    Pune, Maharashtra, India
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-medium mb-2">Email</h3>
                  <p className="text-sm text-muted-foreground">
                    jainsayyam1710@gmail.com<br />
                    support@campusreunite.com
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-medium mb-2">Phone</h3>
                  <p className="text-sm text-muted-foreground">
                    7774010008<br />
                    8446632631
                  </p>
                </div>
              </CardContent>
            </Card>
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