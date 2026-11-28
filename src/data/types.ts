export type ContentField<T> =
  | { status: 'confirmed'; value: T }
  | { status: 'proposed'; value: T }
  | { status: 'pending'; value: null };

export interface Profile {
  name: string;
  initials: string;
  role: ContentField<string>;
  headline: ContentField<string>;
  bio: ContentField<string>;
  contact: {
    whatsapp: ContentField<string>;
    email: ContentField<string>;
    github: ContentField<string>;
    linkedin: ContentField<string>;
    resume: ContentField<string>;
  };
}

export interface Project {
  id: string;
  name: string;
  category: string;
  problem: string;
  description: ContentField<string>;
  features: ContentField<readonly string[]>;
  technologies: ContentField<readonly string[]>;
  contribution: ContentField<string>;
  screenshots: ContentField<readonly { src: string; alt: string }[]>;
  demo: ContentField<string>;
  repository: ContentField<string>;
}

export interface Technology {
  name: string;
  status: 'proposed' | 'confirmed';
}
