import { ActionButton } from '@/components/action-button';
import { DialogForm } from '@/components/confirm-button';
import { Field, SelectField } from '@/components/form';
import { DataTable } from '@/components/table';
import { Card, PageHead } from '@/components/ui';
import { changeRole, invite, removeMember, withdrawInvite } from '@/features/shop/actions';
import { get } from '@/lib/api/client';
import type { Invite, Member } from '@/lib/api/types';
import { atLeast, requireMerchant } from '@/lib/auth';
import { TIMEZONE, dayAndTime, fullDay } from '@/lib/dates';
import { words } from '@/lib/labels';

export const metadata = { title: 'Team' };

const ROLES = [
  { value: 'staff', text: 'Staff: books and follows deliveries' },
  { value: 'manager', text: 'Manager: also stores, reports and API keys' },
  { value: 'owner', text: 'Owner: everything, including the bank account' },
];

export default async function TeamPage() {
  const { user, shop } = await requireMerchant();
  const { members, invites } = await get<{ members: Member[]; invites: Invite[] }>(
    '/v2/merchant/members',
  );
  const isOwner = atLeast(shop.role, 'owner');
  const zone = TIMEZONE[shop.city];
  return (
    <>
      <PageHead title="Team">
        {isOwner && (
          <DialogForm open="Invite someone" title="Invite someone" submit="Send" action={invite}>
            <Field name="email" label="Email" input={{ type: 'email', required: true }} />
            <SelectField name="role" label="Role" options={ROLES} />
          </DialogForm>
        )}
      </PageHead>
      <DataTable
        rows={members}
        rowKey={(m) => m.user_id}
        empty="Nobody yet."
        columns={[
          {
            head: 'Name',
            cell: (m) => (
              <>
                {m.full_name}
                <div className="muted small">{m.email}</div>
              </>
            ),
          },
          { head: 'Role', cell: (m) => words(m.role) },
          {
            head: 'Last here',
            cell: (m) => (m.last_login_at ? dayAndTime(m.last_login_at, zone) : 'Never'),
          },
          {
            head: '',
            cell: (m) =>
              isOwner &&
              m.user_id !== user.id && (
                <span className="row">
                  <DialogForm
                    quiet
                    small
                    open="Change role"
                    title={m.full_name}
                    submit="Save"
                    action={changeRole.bind(null, m.user_id)}
                  >
                    <SelectField
                      name="role"
                      label="Role"
                      options={ROLES}
                      select={{ defaultValue: m.role }}
                    />
                  </DialogForm>
                  <ActionButton quiet action={removeMember.bind(null, m.user_id)}>
                    Remove
                  </ActionButton>
                </span>
              ),
          },
        ]}
      />
      {invites.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Card title="Invited">
            <table>
              <tbody>
                {invites.map((i) => (
                  <tr key={i.id}>
                    <td>{i.email}</td>
                    <td>{words(i.role)}</td>
                    <td>Open until {fullDay(i.expires_at, zone)}</td>
                    <td>
                      {isOwner && (
                        <ActionButton quiet action={withdrawInvite.bind(null, i.id)}>
                          Withdraw
                        </ActionButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </>
  );
}
