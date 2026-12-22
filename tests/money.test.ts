import { describe, expect, it } from 'vitest';
import { fromBps, money, parseMoney, percent, shortMoney, toInput } from '@/lib/money';

describe('money', () => {
  it('leaves out empty kobo', () => {
    expect(money(150_000, 'NGN')).toBe('₦1,500');
    expect(money(150_050, 'GHS')).toBe('GH₵1,500.50');
    expect(money(-5, 'KES')).toBe('-KSh 0.05');
  });

  it('shortens large amounts', () => {
    expect(shortMoney(34_000_000, 'NGN')).toBe('₦340k');
    expect(shortMoney(120_000_000, 'NGN')).toBe('₦1.2m');
    expect(shortMoney(99_990_000, 'NGN')).toBe('₦1m');
    expect(shortMoney(45_000, 'NGN')).toBe('₦450');
  });

  it.each([
    ['1500', 150_000],
    ['1,500.5', 150_050],
    ['₦2 000', 200_000],
    ['GH₵12.05', 1_205],
    ['0', 0],
  ])('reads %s', (text, minor) => expect(parseMoney(text)).toBe(minor));

  it.each(['', 'abc', '-5', '1.234', '1.5.2'])('does not read "%s"', (text) =>
    expect(parseMoney(text)).toBeNull(),
  );

  it('goes back and forth between amounts and input fields', () => {
    for (const minor of [0, 5, 1_050, 150_000]) expect(parseMoney(toInput(minor))).toBe(minor);
  });

  it('shows rates', () => {
    expect(percent(0.296)).toBe('30%');
    expect(percent(null)).toBe('n/a');
    expect(fromBps(750)).toBe('7.5%');
  });
});
