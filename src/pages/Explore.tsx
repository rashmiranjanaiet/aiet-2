import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/context/AuthContext';
import { Search, Filter, Calendar, Award } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  prize: string;
  deadline: string;
  organizer: string;
  image_url: string;
}

export function Explore() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { user } = useAuth();
  const [applying, setApplying] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((data) => {
        setEvents(data);
        setFilteredEvents(data);
      });
  }, []);

  useEffect(() => {
    let result = events;
    if (searchTerm) {
      result = result.filter(e => e.title.toLowerCase().includes(searchTerm.toLowerCase()) || e.description.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (selectedCategory !== 'All') {
      result = result.filter(e => e.category === selectedCategory);
    }
    setFilteredEvents(result);
  }, [searchTerm, selectedCategory, events]);

  const handleApply = async (eventId: string) => {
    if (!user) {
      alert('Please login to apply');
      return;
    }
    setApplying(eventId);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId }),
      });
      if (res.ok) {
        alert('Applied successfully!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to apply');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setApplying(null);
    }
  };

  const categories = ['All', ...Array.from(new Set(events.map(e => e.category)))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 space-y-4 md:space-y-0">
        <h1 className="text-3xl font-bold text-text-heading">Explore Opportunities</h1>
        
        <div className="flex space-x-4 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-sub h-4 w-4" />
            <input
              type="text"
              placeholder="Search events..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => (
          <Card key={event.id} className="flex flex-col h-full overflow-hidden hover:shadow-lg transition-shadow">
            <div className="h-48 overflow-hidden relative">
              <img src={event.image_url} alt={event.title} className="w-full h-full object-cover transition-transform hover:scale-105" referrerPolicy="no-referrer" />
              <Badge className="absolute top-4 right-4 bg-white/90 text-text-heading backdrop-blur-sm">
                {event.category}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle className="line-clamp-1">{event.title}</CardTitle>
              <CardDescription className="flex items-center mt-2">
                <span className="font-medium text-primary">{event.organizer}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-text-sub text-sm line-clamp-3 mb-4">{event.description}</p>
              <div className="flex items-center justify-between text-sm text-text-sub">
                <div className="flex items-center">
                  <Award className="h-4 w-4 mr-1 text-warning" />
                  <span>{event.prize}</span>
                </div>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  <span>{new Date(event.deadline).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t border-slate-100 dark:border-slate-800 pt-4">
              <Button 
                className="w-full" 
                onClick={() => handleApply(event.id)}
                isLoading={applying === event.id}
              >
                Apply Now
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
