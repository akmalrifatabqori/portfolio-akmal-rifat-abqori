export type Profile = {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  location: string;
  email: string;
  whatsapp: string;
  instagram: string;
  behance: string;
  dribbble: string;
  github: string;
  updated_at: string;
};

export type Work = {
  id: number;
  title: string;
  category: string;
  year: string;
  description: string;
  link: string | null;
  image_url: string | null;
  is_sample: number;
  sort: number;
  created_at: string;
};

export type Skill = {
  id: number;
  name: string;
  level: number;
  category: string;
  is_sample: number;
  sort: number;
};

export type Message = {
  id: number;
  name: string;
  email: string;
  subject: string;
  body: string;
  is_read: number;
  created_at: string;
};
