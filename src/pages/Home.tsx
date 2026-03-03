import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { motion } from 'motion/react';

export function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-white dark:bg-bg-dark overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white dark:bg-bg-dark sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-4xl tracking-tight font-extrabold text-text-heading sm:text-5xl md:text-6xl"
                >
                  <span className="block xl:inline">Unlock your potential with</span>{' '}
                  <span className="block text-primary xl:inline">lrig</span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="mt-3 text-base text-text-sub sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0"
                >
                  Discover hackathons, competitions, internships, and more. Connect with like-minded students and showcase your skills to the world.
                </motion.p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Link to="/register">
                      <Button size="lg" className="w-full md:w-auto">Get Started</Button>
                    </Link>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link to="/explore">
                      <Button variant="secondary" size="lg" className="w-full md:w-auto">Explore Events</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
          <img
            className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full opacity-90"
            src="https://picsum.photos/seed/students/1600/1200"
            alt="Students working together"
            referrerPolicy="no-referrer"
          />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-bg-main dark:bg-bg-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-primary font-semibold tracking-wide uppercase">Features</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-text-heading sm:text-4xl">
              Everything you need to succeed
            </p>
            <p className="mt-4 max-w-2xl text-xl text-text-sub lg:mx-auto">
              From finding the right opportunity to tracking your applications, we've got you covered.
            </p>
          </div>

          <div className="mt-10">
            <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10">
              {[
                {
                  title: 'Curated Opportunities',
                  description: 'Hand-picked events and competitions tailored to your interests and skills.',
                  icon: '🎯',
                },
                {
                  title: 'Seamless Applications',
                  description: 'Apply to multiple events with a single profile. Track your status in real-time.',
                  icon: '📝',
                },
                {
                  title: 'Community & Networking',
                  description: 'Connect with other students, form teams, and collaborate on projects.',
                  icon: '🤝',
                },
                {
                  title: 'Skill Growth',
                  description: 'Participate in challenges that push your boundaries and help you learn new technologies.',
                  icon: '🚀',
                },
              ].map((feature) => (
                <div key={feature.title} className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-primary text-white text-2xl">
                      {feature.icon}
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-text-heading">{feature.title}</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-text-sub">{feature.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
