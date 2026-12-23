import {describe,it,expect} from 'vitest';
import {emi,amortization,sip,compound,gst,breakEven} from './index';
describe('financial calculations',()=>{
 it('handles zero-rate EMI',()=>expect(emi(120000,0,12)).toBe(10000));
 it('calculates standard EMI',()=>expect(emi(100000,12,12)).toBeCloseTo(8884.878,2));
 it('creates a paying-down amortization schedule',()=>{const x=amortization(100000,12,12,500);expect(x.rows).toHaveLength(12);expect(x.rows.at(-1).closing).toBe(0);expect(x.totalCost).toBeGreaterThan(100500);});
 it('calculates zero-return monthly SIP',()=>{const x=sip(1000,0,1);expect(x.invested).toBe(12000);expect(x.corpus).toBe(12000);});
 it('calculates compound interest',()=>expect(compound(1000,10,1,1).maturity).toBeCloseTo(1100));
 it('splits GST inclusive correctly',()=>expect(gst(118,18,true).base).toBeCloseTo(100));
 it('rounds break-even units up',()=>expect(breakEven(1000,60,100).units).toBe(25));
 it('rejects invalid loan values',()=>expect(()=>emi(-1,5,12)).toThrow());
});
