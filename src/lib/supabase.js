import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(
  supabaseUrl || '',
  supabaseAnonKey || ''
);

// Auth related functions
export const signUp = async (email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  
  if (error) throw error;
  return data;
};

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const getSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};

// Initialize database schema
export const initializeSchema = async () => {
  // This function would be used in development to set up the database schema
  // In production, you would use migrations or the Supabase dashboard
  
  // Example: Create users table extensions (if not already created by Supabase Auth)
  const { error: userExtensionError } = await supabase
    .from('users')
    .upsert([
      {
        id: 'placeholder', // Will be replaced by actual user ID
        subscriptionTier: 'free',
        createdAt: new Date().toISOString(),
      },
    ]);
  
  if (userExtensionError && !userExtensionError.message.includes('already exists')) {
    console.error('Error creating user extensions:', userExtensionError);
  }
  
  // Create papers table
  const { error: papersError } = await supabase.rpc('create_table_if_not_exists', {
    table_name: 'papers',
    table_definition: `
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      analysis_result JSONB
    `
  });
  
  if (papersError) {
    console.error('Error creating papers table:', papersError);
  }
  
  // Create validation_runs table
  const { error: validationRunsError } = await supabase.rpc('create_table_if_not_exists', {
    table_name: 'validation_runs',
    table_definition: `
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      paper_id UUID REFERENCES papers(id) ON DELETE CASCADE,
      simulation_parameters JSONB,
      simulation_result JSONB,
      report_url TEXT,
      run_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      status TEXT
    `
  });
  
  if (validationRunsError) {
    console.error('Error creating validation_runs table:', validationRunsError);
  }
};

