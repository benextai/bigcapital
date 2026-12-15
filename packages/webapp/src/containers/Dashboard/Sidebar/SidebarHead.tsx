// @ts-nocheck
import { useHistory } from 'react-router-dom';
import {
  Button,
  Popover,
  Menu,
  MenuItem,
  MenuDivider,
  Position,
} from '@blueprintjs/core';

import { Icon, FormattedMessage as T } from '@/components';

import { withCurrentOrganization } from '@/containers/Organization/withCurrentOrganization';
import { withDialogActions } from '@/containers/Dialog/withDialogActions';
import { useAuthenticatedAccount } from '@/hooks/query';
import { useAuthActions } from '@/hooks/state';
import { DialogsName } from '@/constants/dialogs';
import { compose, firstLettersArgs } from '@/utils';

// Popover modifiers.
const POPOVER_MODIFIERS = {
  offset: { offset: '28, 8' },
};

/**
 * Sideabr head.
 */
function SidebarHeadJSX({
  // #withCurrentOrganization
  organization,
  // #withDialogActions
  openDialog,
}) {
  const history = useHistory();
  const { setLogout } = useAuthActions();

  // Retrieve authenticated user information.
  const { data: user } = useAuthenticatedAccount();

  return (
    <div className="sidebar__head">
      <div className="sidebar__head-organization">
        <Popover
          modifiers={POPOVER_MODIFIERS}
          boundary={'window'}
          content={
            <Menu className={'menu--dashboard-organization'}>
              <div class="org-item">
                <div class="org-item__logo">
                  {firstLettersArgs(...(organization.name || '').split(' '))}{' '}
                </div>
                <div class="org-item__name">{organization.name}</div>
              </div>
              <MenuDivider />
              <div class="org-item__user">
                <div class="org-item__user-name">
                  {user.first_name} {user.last_name}
                </div>
                <div class="org-item__user-org">
                  <T id="organization_id" />: {user.tenant_id}
                </div>
              </div>
              <MenuDivider />
              <MenuItem
                text={<T id={'keyboard_shortcuts'} />}
                onClick={() => openDialog(DialogsName.KeyboardShortcutForm)}
              />
              <MenuItem
                text={<T id={'preferences'} />}
                onClick={() => history.push('/preferences')}
              />
              <MenuItem text={<T id={'logout'} />} onClick={() => setLogout()} />
            </Menu>
          }
          position={Position.BOTTOM}
          minimal={true}
        >
          <Button
            className="title"
            rightIcon={<Icon icon={'caret-down-16'} size={16} />}
          >
            <span className="bx-org-tile" aria-hidden="true">
              {(organization.name || '').trim().charAt(0).toUpperCase()}
            </span>
            {organization.name}
          </Button>
        </Popover>
        <span class="subtitle">{user.full_name}</span>
      </div>

      <div className="sidebar__head-logo">
        <Icon
          icon={'mini-bigcapital'}
          width={28}
          height={28}
          className="bigcapital--alt"
        />
      </div>
    </div>
  );
}

export const SidebarHead = compose(
  withCurrentOrganization(({ organization }) => ({ organization })),
  withDialogActions,
)(SidebarHeadJSX);
