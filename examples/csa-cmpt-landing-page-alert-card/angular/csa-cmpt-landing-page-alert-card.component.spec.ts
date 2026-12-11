import { TestBed } from '@angular/core/testing';
import {
  CsaCmptLandingPageAlertCardComponent, type CsaAlert,
} from './csa-cmpt-landing-page-alert-card.component';

const NEW_LEAD: CsaAlert = {
  userFullName: 'John Doe',
  label: 'New Lead Assignment',
  message: 'You have been assigned a new lead from Tech Solutions Inc.',
  timestamp: '09/27/2026 01:32:10 AM EST',
};

const FOLLOW_UP: CsaAlert = {
  userFullName: 'Jane Smith',
  label: 'Follow-up Required',
  message: 'Lead ABC Corp requires immediate follow-up',
  timestamp: '09/16/2026 09:06:55 PM EST',
};

function render(alert: CsaAlert) {
  const fixture = TestBed.createComponent(CsaCmptLandingPageAlertCardComponent);
  fixture.componentRef.setInput('alert', alert);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

describe('CsaCmptLandingPageAlertCardComponent (rule!CSA_CMPT_LandingPageAlertCard)', () => {
  it('creates without error', () => {
    expect(render(NEW_LEAD).fixture.componentInstance).toBeTruthy();
  });

  it('renders an appian-card-layout with SEMI_ROUNDED shape', () => {
    const { host } = render(NEW_LEAD);
    const card = host.querySelector('appian-card-layout')!;
    expect(card).toBeTruthy();
    expect(card.getAttribute('shape')).toBe('SEMI_ROUNDED');
  });

  it('shows the alert label', () => {
    expect(render(NEW_LEAD).host.textContent).toContain('New Lead Assignment');
  });

  it('shows user full name and message', () => {
    const text = render(NEW_LEAD).host.textContent!;
    expect(text).toContain('John Doe');
    expect(text).toContain('Tech Solutions Inc.');
  });

  it('shows the timestamp', () => {
    expect(render(NEW_LEAD).host.textContent).toContain('09/27/2026');
  });

  it('uses BELL icon for non-follow-up labels', () => {
    const { fixture } = render(NEW_LEAD);
    const vals = (fixture.componentInstance as any)['value']() as Array<{ type?: string; icon?: string }>;
    expect(vals.find((v) => v?.type === 'richTextIcon')?.['icon']).toBe('BELL');
  });

  it('uses CLOCK-O icon for Follow-up Required', () => {
    const { fixture } = render(FOLLOW_UP);
    const vals = (fixture.componentInstance as any)['value']() as Array<{ type?: string; icon?: string }>;
    expect(vals.find((v) => v?.type === 'richTextIcon')?.['icon']).toBe('CLOCK-O');
  });

  it('uses orange accent for Follow-up Required', () => {
    const { fixture } = render(FOLLOW_UP);
    const vals = (fixture.componentInstance as any)['value']() as Array<{ type?: string; color?: string }>;
    expect(vals.find((v) => v?.type === 'richTextIcon')?.['color']).toBe('#C45C26');
  });

  it('uses blue accent for other labels', () => {
    const { fixture } = render(NEW_LEAD);
    const vals = (fixture.componentInstance as any)['value']() as Array<{ type?: string; color?: string }>;
    expect(vals.find((v) => v?.type === 'richTextIcon')?.['color']).toBe('#1F6F8B');
  });

  it('shows Follow-up Required content correctly', () => {
    const text = render(FOLLOW_UP).host.textContent!;
    expect(text).toContain('Follow-up Required');
    expect(text).toContain('Jane Smith');
    expect(text).toContain('ABC Corp');
  });

  it('re-computes when alert input changes', () => {
    const { fixture, host } = render(NEW_LEAD);
    fixture.componentRef.setInput('alert', FOLLOW_UP);
    fixture.detectChanges();
    expect(host.textContent).toContain('Follow-up Required');
    expect(host.textContent).not.toContain('New Lead Assignment');
  });
});
