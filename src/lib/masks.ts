


export const CPF_MASK = {
  pattern: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
  maxRawLength: 11,
  maxFormattedLength: 14,

  
  format(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, this.maxRawLength);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
  },

  
  unformat(value: string): string {
    return value.replace(/\D/g, '').slice(0, this.maxRawLength);
  },

  
  validate(value: string): boolean {
    const digits = this.unformat(value);
    if (digits.length !== 11) return false;
    if (/^(\d)\1+$/.test(digits)) return false;

    
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(digits[i], 10) * (10 - i);
    }
    let check1 = (sum * 10) % 11;
    if (check1 === 10) check1 = 0;
    if (check1 !== parseInt(digits[9], 10)) return false;

    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(digits[i], 10) * (11 - i);
    }
    let check2 = (sum * 10) % 11;
    if (check2 === 10) check2 = 0;
    if (check2 !== parseInt(digits[10], 10)) return false;

    return true;
  },
};


export const PHONE_MASK = {
  pattern: /^\(\d{2}\)\s\d{4,5}-\d{4}$/,
  maxRawLength: 11,
  maxFormattedLength: 15,

  
  format(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, this.maxRawLength);
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
  },

  
  unformat(value: string): string {
    return value.replace(/\D/g, '').slice(0, this.maxRawLength);
  },

  
  validate(value: string): boolean {
    const digits = this.unformat(value);
    
    return digits.length === 10 || digits.length === 11;
  },
};


function isValidMySQLDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= daysInMonth[month - 1];
}

export const DATE_MASK = {
  pattern: /^\d{2}\/\d{2}\/\d{4}$/,
  maxRawLength: 8,
  maxFormattedLength: 10,

  format(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, this.maxRawLength);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
  },

  unformat(value: string): string {
    return value.replace(/\D/g, '').slice(0, this.maxRawLength);
  },

  validate(value: string): boolean {
    if (!this.pattern.test(value)) return false;
    const [day, month, year] = value.split('/');
    return isValidMySQLDate(`${year}-${month}-${day}`);
  },

  toMySQLFormat(value: string): string | null {
    if (!this.validate(value)) return null;
    const [day, month, year] = value.split('/');
    return `${year}-${month}-${day}`;
  },

  validateMySQLDate(value: unknown): value is string {
    return isValidMySQLDate(value);
  },
};


export const CREF_MASK = {
  maxRawLength: 20,
  maxFormattedLength: 20,

  format(value: string): string {
    
    return value.toUpperCase().slice(0, this.maxRawLength);
  },

  unformat(value: string): string {
    return value.trim().slice(0, this.maxRawLength);
  },

  validate(value: string): boolean {
    return value.trim().length >= 5 && value.trim().length <= 20;
  },
};


export const CURRENCY_MASK = {
  maxRawLength: 15,
  maxFormattedLength: 20,

  format(value: string): string {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    const number = parseInt(digits, 10) / 100;
    return number.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  },

  unformat(value: string): string {
    
    const clean = value.replace(/[^\d,-]/g, '').replace(',', '.');
    const number = parseFloat(clean);
    if (isNaN(number)) return '0';
    return Math.round(number * 100).toString();
  },

  validate(value: string): boolean {
    const clean = value.replace(/[^\d,-]/g, '').replace(',', '.');
    const number = parseFloat(clean);
    return !isNaN(number) && number >= 0;
  },
};


export function useMask(mask: typeof CPF_MASK) {
  const format = (value: string) => mask.format(value);
  const unformat = (value: string) => mask.unformat(value);
  const validate = (value: string) => mask.validate(value);

  return { format, unformat, validate };
}


export const MASKS = {
  cpf: CPF_MASK,
  phone: PHONE_MASK,
  date: DATE_MASK,
  cref: CREF_MASK,
  currency: CURRENCY_MASK,
} as const;

export type MaskKey = keyof typeof MASKS;