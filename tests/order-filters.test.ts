import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { OrderFilters } from '@/features/orders/filters';
import { orderQuery } from '@/features/orders/query';

describe('OrderFilters', () => {
  it('keeps the show tab when searching', () => {
    const html = renderToStaticMarkup(
      createElement(OrderFilters, { params: { show: 'delivered', q: 'Bola' } }),
    );
    expect(html).toContain('name="show"');
    expect(html).toContain('value="delivered"');
  });
});

describe('orderQuery', () => {
  it('scopes a search to the delivered tab', () => {
    expect(orderQuery({ show: 'delivered', q: 'Bola' }, 'lagos')).toMatchObject({
      status: 'delivered',
      q: 'Bola',
    });
  });
});
