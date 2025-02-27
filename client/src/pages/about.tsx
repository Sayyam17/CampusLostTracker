
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-8">
      {/* Banner Section */}
      <section className="relative overflow-hidden rounded-lg">
        <div className="relative">
          <img 
            src="https://i.ibb.co/jJCB0NY/reconnect-with-belongings-banner.jpg" 
            alt="Reconnect with Your Belongings" 
            className="w-full object-cover rounded-lg"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <h1 className="text-4xl md:text-5xl font-bold text-white">Reconnect with Your Belongings</h1>
          </div>
        </div>
      </section>

      <section className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">CampusReunite</h1>
        <p className="text-muted-foreground mb-8">
          A community-driven platform that bridges the gap between people who have lost items and those who find them.
        </p>
      </section>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Our Mission</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="mb-4 rounded-lg overflow-hidden h-40">
              <img 
                src="https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&auto=format&fit=crop&w=750&q=80" 
                alt="Happy students reconnected with their belongings" 
                className="w-full h-full object-cover"
              />
            </div>
            <p>
              CampusReunite was founded with a simple yet powerful mission: to help reunite people with their lost belongings on campus. 
              We understand how stressful it can be to lose something important, which is why we've created this platform to make the 
              recovery process easier and more efficient.
            </p>
            <p>
              Using advanced features like geolocation and AI-based photo matching, we simplify the process of reuniting people with their belongings.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-lg overflow-hidden h-40">
              <img 
                src="https://images.unsplash.com/photo-1517842645767-c639042777db?ixlib=rb-4.0.3&auto=format&fit=crop&w=750&q=80" 
                alt="Lost and Found Process" 
                className="w-full h-full object-cover"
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

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Most Commonly Lost Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <div className="aspect-square rounded-lg overflow-hidden mb-2">
                <img 
                  src="https://images.unsplash.com/photo-1566010503302-2960d0f5951e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80" 
                  alt="Keys" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Keys</p>
            </div>
            <div className="text-center">
              <div className="aspect-square rounded-lg overflow-hidden mb-2">
                <img 
                  src="https://images.unsplash.com/photo-1598327105666-5b89351aff97?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80" 
                  alt="Wallet" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Wallets</p>
            </div>
            <div className="text-center">
              <div className="aspect-square rounded-lg overflow-hidden mb-2">
                <img 
                  src="https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80" 
                  alt="Phones" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Phones</p>
            </div>
            <div className="text-center">
              <div className="aspect-square rounded-lg overflow-hidden mb-2">
                <img 
                  src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80" 
                  alt="Laptops" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Laptops</p>
            </div>
            <div className="text-center">
              <div className="aspect-square rounded-lg overflow-hidden mb-2">
                <img 
                  src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80" 
                  alt="Books" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Books</p>
            </div>
            <div className="text-center">
              <div className="aspect-square rounded-lg overflow-hidden mb-2">
                <img 
                  src="https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80" 
                  alt="Glasses" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium">Glasses</p>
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
                  E-Building 216<br />
                  Vishwakarma Institute of Technology
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <Phone className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Phone</h3>
                <p className="text-muted-foreground">+1 23 456 789</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <Mail className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <h3 className="font-medium">Email</h3>
                <p className="text-muted-foreground">support@campusreunite.com</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="bg-muted p-8 rounded-lg">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-2xl font-bold mb-4">CampusReunite</h2>
              <p className="text-muted-foreground mb-4">
                A community-driven platform that bridges the gap between people who have lost items and those who find them.
                Using advanced features like geolocation and AI-based photo matching, it simplifies the process of reuniting
                people with their belongings.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="rounded-full bg-foreground/10 p-2 hover:bg-foreground/20">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>
                <a href="#" className="rounded-full bg-foreground/10 p-2 hover:bg-foreground/20">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="rounded-full bg-foreground/10 p-2 hover:bg-foreground/20">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" />
                  </svg>
                </a>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-3">Quick Links</h3>
                <ul className="space-y-2">
                  <li><a href="/" className="text-muted-foreground hover:text-foreground">Home</a></li>
                  <li><a href="/about" className="text-muted-foreground hover:text-foreground">About Us</a></li>
                  <li><a href="#" className="text-muted-foreground hover:text-foreground">How It Works</a></li>
                  <li><a href="#" className="text-muted-foreground hover:text-foreground">Lost Items</a></li>
                  <li><a href="#" className="text-muted-foreground hover:text-foreground">Found Items</a></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Support</h3>
                <ul className="space-y-2">
                  <li><a href="#" className="text-muted-foreground hover:text-foreground">FAQs</a></li>
                  <li><a href="/report/lost" className="text-muted-foreground hover:text-foreground">Report Lost Item</a></li>
                  <li><a href="/report/found" className="text-muted-foreground hover:text-foreground">Report Found Item</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="text-center py-8">
        <p className="text-muted-foreground">
          CampusReunite © {new Date().getFullYear()}. All rights reserved.
        </p>
      </section>
    </div>
  );
}
