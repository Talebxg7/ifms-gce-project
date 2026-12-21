'use client';
import DeleteButton from './DeleteButton';
import FormError from './FormError';
import { useState } from 'react';
import { Shield, UserPlus, KeyRound, Check, Lock } from 'lucide-react';
import {
    createAccessRoleAction,
    createManagerAction,
    updateManagerAccessRoleAction,
    deleteManagerAction
} from '@/app/actions';

const PERMISSION_OPTIONS = [
  { key: 'dashboard', label: 'Dashboard & Live Map' },
  { key: 'vehicles', label: 'Vehicles' },
  { key: 'drivers', label: 'Drivers' },
  { key: 'orders', label: 'Movement Orders' },
  { key: 'trips', label: 'Trip History' },
  { key: 'reports', label: 'Insights & Reports' },
];

const PERMISSION_LABELS = Object.fromEntries(
  PERMISSION_OPTIONS.map((option) => [option.key, option.label])
);

export default function AdminClient({ managers, accessRoles }) {
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [showManagerForm, setShowManagerForm] = useState(false);
  const [newRolePermissions, setNewRolePermissions] = useState([]);
  const [roleError, setRoleError] = useState('');
  const [managerError, setManagerError] = useState('');

  const fullAccessCount = managers.filter(
    (managerItem) => managerItem.permissions.length === PERMISSION_OPTIONS.length
  ).length;

  function toggleNewRolePermission(permissionKey) {
    if (newRolePermissions.includes(permissionKey)) {
      setNewRolePermissions(
        newRolePermissions.filter((item) => item !== permissionKey)
      );
    } else {
      setNewRolePermissions([...newRolePermissions, permissionKey]);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Control</h1>
          <p className="mt-1 text-sm text-blue-200">
            Create reusable access roles and assign them to manager accounts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setShowRoleForm(!showRoleForm);
              setShowManagerForm(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-purple-400/50 bg-purple-500/20 px-4 py-2.5 text-sm font-semibold text-purple-200 hover:bg-purple-500/30"
          >
            <KeyRound size={16} />
            <span>{showRoleForm ? 'Close Role Form' : '+ Create Access Role'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowManagerForm(!showManagerForm);
              setShowRoleForm(false);
            }}
            className="flex items-center gap-2 rounded-xl bg-gce px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            <UserPlus size={16} />
            <span>{showManagerForm ? 'Close Manager Form' : '+ Add Manager'}</span>
          </button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <p className="text-xs text-blue-200">Access Roles</p>
          <p className="mt-2 text-3xl font-bold text-purple-300">
            {accessRoles.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <p className="text-xs text-blue-200">Total Managers</p>
          <p className="mt-2 text-3xl font-bold">{managers.length}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <p className="text-xs text-blue-200">Full Access Managers</p>
          <p className="mt-2 text-3xl font-bold text-emerald-300">
            {fullAccessCount}
          </p>
        </div>
      </section>

      {showRoleForm && (
        <section className="rounded-2xl border border-purple-400/30 bg-white/[0.06] p-6">
          <h2 className="text-lg font-semibold">Create New Access Role</h2>
          <p className="mt-1 text-xs text-blue-200">
            Define an access template (e.g. Manager Full Access, Manager Sub Access, Manager Limited Access).
          </p>

          <form
            action={async (formData) => {
              const result = await createAccessRoleAction(formData);
              if( result?.error) {
                setRoleError(result.error);
                return;
              }
              setRoleError('');
              setNewRolePermissions([]);
              setShowRoleForm(false);
            }}
            className="mt-4 space-y-4"
          >
            <input
              name="name"
              required
              placeholder="Access Name (e.g. Manager Sub Access)"
              className="w-full max-w-md rounded-lg p-2.5 text-sm text-black"
            />

            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase text-blue-200">
                  Permissions Included
                </p>
                <div className="flex gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setNewRolePermissions(
                        PERMISSION_OPTIONS.map((option) => option.key)
                      )
                    }
                    className="text-purple-300 hover:underline"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewRolePermissions([])}
                    className="text-blue-200/70 hover:underline"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {PERMISSION_OPTIONS.map((option) => {
                  const isChecked = newRolePermissions.includes(option.key);
                  return (
                    <label
                      key={option.key}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm ${
                        isChecked
                          ? 'border-purple-400/50 bg-purple-500/20 text-white'
                          : 'border-white/10 bg-black/20 text-blue-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        name="permissions"
                        value={option.key}
                        checked={isChecked}
                        onChange={() => toggleNewRolePermission(option.key)}
                        className="accent-purple-500"
                      />
                      <span>{option.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
                <FormError message={roleError} />
            <button
              disabled={newRolePermissions.length === 0}
              className="rounded-xl bg-gce px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save Access Role
            </button>
          </form>
        </section>
      )}

      {showManagerForm && (
        <section className="rounded-2xl border border-purple-400/30 bg-white/[0.06] p-6">
          <h2 className="text-lg font-semibold">Create New Manager Account</h2>

          {accessRoles.length === 0 ? (
            <p className="mt-3 text-sm text-amber-300">
              Please create at least one Access Role first using the &quot;+ Create Access Role&quot; button.
            </p>
          ) : (
            <form
              action={async (formData) => {
                const result = await createManagerAction(formData);
                if(result?.error){
                    setManagerError(result.error);
                    return;
                }
                setManagerError('');
                setShowManagerForm(false);
              }}
              className="mt-4 grid gap-3 md:grid-cols-4"
            >
              <input
                name="name"
                required
                placeholder="Full Name "
                className="rounded-lg p-2.5 text-sm text-black"
              />
              <input
                name="username"
                required
                minLength={4}
                placeholder="Username (min 4 chars)"
                className="rounded-lg p-2.5 text-sm text-black"
              />
              <input
                name="password"
                type="password"
                required
                minLength={8}
                placeholder="Password (min 8 chars)"
                className="rounded-lg p-2.5 text-sm text-black"
              />
              <select
                name="accessRoleId"
                required
                defaultValue=""
                className="rounded-lg p-2.5 text-sm text-black"
              >
                <option value="" disabled>
                  Select Type of Access
                </option>
                {accessRoles.map((roleItem) => (
                  <option key={roleItem.id} value={roleItem.id}>
                    {roleItem.name} ({roleItem.permissions.length} pages)
                  </option>
                ))}
              </select>

              <div className="space-y-3 md:col-span-4">
                <FormError message={managerError}/>
                <button className="rounded-xl bg-gce px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
                  Create Manager
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Access Roles</h2>

        {accessRoles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-sm text-blue-200">
            No access roles created yet. Click <strong>+ Create Access Role</strong> above to create your first role (for example: Manager Full Access, Manager Sub Access, Manager Limited Access).
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {accessRoles.map((roleItem) => (
              <div
                key={roleItem.id}
                className="rounded-2xl border border-white/10 bg-white/[0.06] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-white">{roleItem.name}</p>
                  <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-xs font-semibold text-purple-200">
                    {roleItem.permissions.length} / {PERMISSION_OPTIONS.length}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {roleItem.permissions.map((permissionKey) => (
                    <span
                      key={permissionKey}
                      className="rounded-md bg-black/25 px-2.5 py-1 text-xs text-blue-100"
                    >
                      {PERMISSION_LABELS[permissionKey] || permissionKey}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Manager Accounts</h2>

        {managers.length === 0 ? (
          <p className="text-sm text-blue-200">No manager accounts found.</p>
        ) : (
          <div className="space-y-3">
            {managers.map((managerItem) => {
              const isFullAccess =
                managerItem.permissions.length === PERMISSION_OPTIONS.length;

              return (
                <div
                  key={managerItem.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
                      <Shield size={18} />
                    </div>
                    <div>
                      <p className="font-semibold capitalize">
                        {managerItem.username}
                      </p>
                      <p className="text-xs text-blue-200">
                        {managerItem.access_role_name ||
                          (isFullAccess ? 'Full Access (Legacy)' : 'Custom Access')}{' '}
                        · {managerItem.permissions.length} / {PERMISSION_OPTIONS.length} pages
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {isFullAccess ? (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                        <Check size={13} />
                        Full Access
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
                        <Lock size={13} />
                        Limited
                      </span>
                    )}

                    {accessRoles.length > 0 && (
                      <form
                        action={updateManagerAccessRoleAction}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="hidden"
                          name="userId"
                          value={managerItem.id}
                        />
                        <select
                          key={managerItem.access_role_id || 'none'}
                          name="accessRoleId"
                          required
                          defaultValue={managerItem.access_role_id || ''}
                          className="rounded-lg bg-black/30 px-3 py-1.5 text-xs text-white border border-white/15"
                        >
                          <option value="" disabled className="text-black">
                            Choose Access Role
                          </option>
                          {accessRoles.map((roleItem) => (
                            <option
                              key={roleItem.id}
                              value={roleItem.id}
                              className="text-black"
                            >
                              {roleItem.name}
                            </option>
                          ))}
                        </select>
                        <button className="rounded-lg bg-gce px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90">
                          Save Role
                        </button>
                      </form>
                    )}
                    <DeleteButton
                        title="Delete manager"
                        confirmMessage={`Delete manager "${managerItem.username}" from both Clerk and SQLite?`}
                        onConfirm={() => deleteManagerAction(managerItem.id)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
