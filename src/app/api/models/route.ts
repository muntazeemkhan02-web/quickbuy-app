import { query } from '@/lib/db';
import { BuybackModel } from '@/types';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const models = await query<BuybackModel>('SELECT * FROM buyback_models ORDER BY brand, model');
    return NextResponse.json(models);
  } catch (error) {
    console.error('Error fetching models:', error);
    return NextResponse.json({ error: 'Failed to fetch models' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { id, base_price } = await request.json();
    
    if (!id || base_price === undefined) {
      return NextResponse.json({ error: 'ID and base_price are required' }, { status: 400 });
    }

    const sql = `UPDATE buyback_models SET base_price = ${base_price} WHERE id = '${id}'`;
    await query(sql);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating model price:', error);
    return NextResponse.json({ error: 'Failed to update model price' }, { status: 500 });
  }
}
