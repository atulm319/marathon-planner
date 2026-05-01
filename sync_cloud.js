import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: 'web/.env.local' });

const supabaseUrl = 'https://gzneubfdqxkjardfsgqx.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseKey) {
    console.error("Error: VITE_SUPABASE_ANON_KEY not found in web/.env.local");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function pushToCloud() {
    try {
        const stats = JSON.parse(fs.readFileSync('web/public/user_stats.json', 'utf8'));
        
        console.log("Pushing stats to Supabase...");
        
        const { data, error } = await supabase
            .from('marathon_stats')
            .insert([{ stats }]);

        if (error) throw error;
        
        console.log("Success! Your 1,692-day streak and 3:20 goals are now in the cloud.");
    } catch (err) {
        console.error("Cloud sync failed:", err.message);
    }
}

pushToCloud();
