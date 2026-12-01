import { describe, expect, it } from 'vitest';
import {
  buildGoogleMapsDirectionsUrl,
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  sanitizePhoneDigits,
} from './links';

describe('sanitizePhoneDigits', () => {
  it('strips formatting characters and leading 00 international prefixes', () => {
    expect(sanitizePhoneDigits('+971 50 000-0001')).toBe('971500000001');
    expect(sanitizePhoneDigits('00971 4 123 4567')).toBe('97141234567');
  });

  it('rejects empty, non-numeric, too short, or too long inputs', () => {
    expect(sanitizePhoneDigits('')).toBeNull();
    expect(sanitizePhoneDigits('   ')).toBeNull();
    expect(sanitizePhoneDigits(null)).toBeNull();
    expect(sanitizePhoneDigits('not-a-phone')).toBeNull();
    expect(sanitizePhoneDigits('12345')).toBeNull();
    expect(sanitizePhoneDigits('1234567890123456')).toBeNull();
  });
});

describe('buildTelHref', () => {
  it('formats international and local numbers cleanly into tel: links', () => {
    expect(buildTelHref('+971 4 000 0001')).toBe('tel:+97140000001');
    expect(buildTelHref('00971 4 000 0002')).toBe('tel:+97140000002');
    expect(buildTelHref('04 321 0000')).toBe('tel:043210000');
  });

  it('returns null for empty or invalid phone numbers', () => {
    expect(buildTelHref('')).toBeNull();
    expect(buildTelHref(undefined)).toBeNull();
    expect(buildTelHref('abc')).toBeNull();
    expect(buildTelHref('123')).toBeNull();
  });
});

describe('buildWhatsAppUrl', () => {
  it('builds a wa.me URL with sanitized digits and URL-encoded branch message', () => {
    const url = buildWhatsAppUrl({
      phone: '+971 50 000 0001',
      branchName: 'Arjan',
      message:
        'Hello 7DMC, I would like to book an appointment at the {branch} branch.',
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe('https://wa.me');
    expect(parsed.pathname).toBe('/971500000001');
    expect(parsed.searchParams.get('text')).toBe(
      'Hello 7DMC, I would like to book an appointment at the Arjan branch.',
    );
  });

  it('creates a default branch message when message template is omitted', () => {
    const url = buildWhatsAppUrl({
      phone: '00971500000002',
      branchName: 'Jumeirah',
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.pathname).toBe('/971500000002');
    expect(parsed.searchParams.get('text')).toContain('Jumeirah');
  });

  it('omits query string when neither message nor branchName is supplied', () => {
    expect(buildWhatsAppUrl({ phone: '+971500000001' })).toBe(
      'https://wa.me/971500000001',
    );
  });

  it('returns null for empty or invalid phone numbers', () => {
    expect(
      buildWhatsAppUrl({ phone: '', branchName: 'Arjan' }),
    ).toBeNull();
    expect(
      buildWhatsAppUrl({ phone: 'invalid', branchName: 'Arjan' }),
    ).toBeNull();
    expect(
      buildWhatsAppUrl({ phone: '+971', branchName: 'Jumeirah' }),
    ).toBeNull();
  });
});

describe('resolveBranchWhatsAppPhone', () => {
  it('prefers the branch whatsappNumber when valid', () => {
    expect(
      resolveBranchWhatsAppPhone(
        { slug: 'arjan', whatsappNumber: '+971 50 111 2222' },
        { arjan: '+971 50 999 8888' },
      ),
    ).toBe('+971 50 111 2222');
  });

  it('falls back to matching branch environment fallback when CMS number is blank', () => {
    expect(
      resolveBranchWhatsAppPhone(
        { slug: 'jumeirah', whatsappNumber: '' },
        { jumeirah: '+971 50 777 6666' },
      ),
    ).toBe('+971 50 777 6666');
  });

  it('returns null when neither branch nor fallback has a valid number', () => {
    expect(
      resolveBranchWhatsAppPhone(
        { slug: 'arjan', whatsappNumber: 'n/a' },
        { arjan: '' },
      ),
    ).toBeNull();
  });
});

describe('buildGoogleMapsDirectionsUrl', () => {
  it('uses latitude and longitude when valid coordinates exist', () => {
    const url = buildGoogleMapsDirectionsUrl({
      latitude: 25.0604,
      longitude: 55.2425,
      address: 'Al Sayyah Residence, Arjan, Dubai',
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe('https://www.google.com');
    expect(parsed.pathname).toBe('/maps/search/');
    expect(parsed.searchParams.get('api')).toBe('1');
    expect(parsed.searchParams.get('query')).toBe('25.0604,55.2425');
  });

  it('falls back to branch name and address when coordinates are absent or out of bounds', () => {
    const url = buildGoogleMapsDirectionsUrl({
      latitude: 999,
      longitude: 55.2,
      branchName: '7DMC Jumeirah',
      address: 'Jumeirah Road, Dubai, UAE',
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.searchParams.get('query')).toBe(
      '7DMC Jumeirah, Jumeirah Road, Dubai, UAE',
    );
  });

  it('returns null when neither coordinates nor address information is available', () => {
    expect(
      buildGoogleMapsDirectionsUrl({
        latitude: null,
        longitude: null,
        address: '   ',
        branchName: '',
      }),
    ).toBeNull();
  });
});
