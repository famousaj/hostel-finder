  import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabasecl = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export function checkPasswordStrength(password, paragraph, bar) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  let strength = "", color = "";
  switch (score) {
    case 0: case 1: strength = "Very Weak"; color = "red"; break;
    case 2: strength = "Weak"; color = "orange"; break;
    case 3: strength = "Moderate"; color = "gold"; break;
    case 4: strength = "Strong"; color = "green"; break;
    case 5: strength = "Very Strong"; color = "darkgreen"; break;
  }

  if (paragraph && bar) {
    paragraph.style.display = "block";
    bar.style.display = "block";
    paragraph.textContent = `Password strength: ${strength}`;
    bar.style.width = `${score * 10}%`;
    bar.style.background = color;
  }
}