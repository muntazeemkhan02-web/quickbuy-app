import { query } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const { 
      customer_name, 
      customer_phone, 
      model, 
      details, 
      offer_price 
    } = await request.json();

    if (!customer_name || !customer_phone || !model || !offer_price) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = uuidv4();
    const detailsStr = typeof details === 'string' ? details : JSON.stringify(details);
    
    const sql = `INSERT INTO deals (id, customer_name, customer_phone, model, details, offer_price, status) 
                 VALUES ('${id}', '${customer_name}', '${customer_phone}', '${model}', '${detailsStr}', ${offer_price}, 'saved')`;
    
    await query(sql);

    return NextResponse.json({ id, status: 'saved' }, { status: 201 });
  } catch (error) {
    console.error('Error creating deal:', error);
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const deals = await query(`SELECT * FROM deals ORDER BY created_at DESC`);
    return NextResponse.json(deals);
  } catch (error) {
    console.error('Error fetching deals:', error);
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 });
  }
}
