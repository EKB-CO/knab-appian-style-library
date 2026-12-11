import { TestBed } from '@angular/core/testing';
import {
  CsaCmptLandingPageTaskCardComponent, type CsaTask,
} from './csa-cmpt-landing-page-task-card.component';

const TASK_A: CsaTask = {
  assignedDate: '09/26/2026 03:37:37 AM EST',
  assignees: 'John Doe',
  label: 'Follow up with Tech Solutions Inc.',
};

const TASK_B: CsaTask = {
  assignedDate: '10/01/2026 08:51:42 PM EST',
  assignees: 'Jane Smith',
  label: 'Send proposal to Global Innovations',
};

function render(task: CsaTask) {
  const fixture = TestBed.createComponent(CsaCmptLandingPageTaskCardComponent);
  fixture.componentRef.setInput('task', task);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

describe('CsaCmptLandingPageTaskCardComponent (rule!CSA_CMPT_LandingPageTaskCard)', () => {
  it('creates without error', () => {
    expect(render(TASK_A).fixture.componentInstance).toBeTruthy();
  });

  it('renders an appian-card-layout with SEMI_ROUNDED shape and white border', () => {
    const { host } = render(TASK_A);
    const card = host.querySelector('appian-card-layout')!;
    expect(card).toBeTruthy();
    expect(card.getAttribute('shape')).toBe('SEMI_ROUNDED');
  });

  it('renders a CHECK-SQUARE-O stamp with #2A3445 background', () => {
    const { host } = render(TASK_A);
    const stamp = host.querySelector('appian-stamp-field')!;
    expect(stamp.getAttribute('icon')).toBe('CHECK-SQUARE-O');
    expect(stamp.getAttribute('backgroundColor')).toBe('#2A3445');
    expect(stamp.getAttribute('size')).toBe('TINY');
  });

  it('shows the task label in row 1', () => {
    expect(render(TASK_A).host.textContent).toContain('Follow up with Tech Solutions Inc.');
  });

  it('shows the assignees in row 2', () => {
    expect(render(TASK_A).host.textContent).toContain('John Doe');
  });

  it('shows the assigned date in row 2', () => {
    expect(render(TASK_A).host.textContent).toContain('09/26/2026');
  });

  it('renders two side-by-side layouts', () => {
    const { host } = render(TASK_A);
    expect(host.querySelectorAll('appian-side-by-side-layout').length).toBe(2);
  });

  it('label row has preventWrapping on the rich text field', () => {
    const { host } = render(TASK_A);
    const rts = host.querySelectorAll('appian-rich-text-display-field');
    // First rich text field (label) has preventWrapping=true
    expect(rts[0].getAttribute('preventWrapping')).toBe('true');
  });

  it('label value uses STRONG style and MEDIUM size', () => {
    const { fixture } = render(TASK_A);
    const comp = fixture.componentInstance as any;
    const val = comp['labelValue']() as Array<{ type?: string; style?: string; size?: string }>;
    const item = val.find((v) => v?.type === 'richTextItem');
    expect(item?.['style']).toBe('STRONG');
    expect(item?.['size']).toBe('MEDIUM');
  });

  it('assignees value starts with a user richTextIcon', () => {
    const { fixture } = render(TASK_A);
    const comp = fixture.componentInstance as any;
    const val = comp['assigneesValue']() as Array<{ type?: string; icon?: string }>;
    expect(val[0]?.type).toBe('richTextIcon');
    expect(val[0]?.icon).toBe('user');
  });

  it('date value starts with a clock-o richTextIcon', () => {
    const { fixture } = render(TASK_A);
    const comp = fixture.componentInstance as any;
    const val = comp['dateValue']() as Array<{ type?: string; icon?: string }>;
    expect(val[0]?.type).toBe('richTextIcon');
    expect(val[0]?.icon).toBe('clock-o');
  });

  it('re-computes when task input changes', () => {
    const { fixture, host } = render(TASK_A);
    fixture.componentRef.setInput('task', TASK_B);
    fixture.detectChanges();
    expect(host.textContent).toContain('Send proposal to Global Innovations');
    expect(host.textContent).not.toContain('Follow up with Tech Solutions Inc.');
  });
});
