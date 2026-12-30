import { supabase } from './supabaseClient';

export async function testConnection() {
    const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .limit(5);

    if (error) {
        console.error('Supabase Error:', error.message);
    } else {
        console.log('Supabase Connected Successfully!');
        console.log('Jobs:', data);
    }
}