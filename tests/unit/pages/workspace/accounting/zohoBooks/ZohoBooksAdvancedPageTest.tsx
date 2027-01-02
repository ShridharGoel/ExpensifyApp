import {render} from '@testing-library/react-native';

import {updateZohoBooksCanCreateVendors} from '@libs/actions/connections/ZohoBooks';

import CONST from '@src/CONST';
import type {Policy} from '@src/types/onyx';

import type {ComponentType, ReactNode} from 'react';

import React from 'react';

import createMock from '../../../../../utils/createMock';

type ToggleProps = {
    title?: string;
    subtitle?: string;
    isActive?: boolean;
    switchSentryLabel?: string;
    onToggle?: (isEnabled: boolean) => void;
};

const mockRenderedToggles: ToggleProps[] = [];
let mockIsVendorMatchingBetaEnabled = true;

jest.mock('@pages/workspace/withPolicyConnections', () => ({
    __esModule: true,
    default: (Component: ComponentType) => Component,
}));

jest.mock('@components/ConnectionLayout', () => {
    function MockConnectionLayout({children}: {children: ReactNode}) {
        return children;
    }
    return {
        __esModule: true,
        default: MockConnectionLayout,
    };
});
jest.mock('@components/Accordion', () => {
    function MockAccordion({children}: {children: ReactNode}) {
        return children;
    }
    return {
        __esModule: true,
        default: MockAccordion,
    };
});
jest.mock('@components/OfflineWithFeedback', () => {
    function MockOfflineWithFeedback({children}: {children: ReactNode}) {
        return children;
    }
    return {
        __esModule: true,
        default: MockOfflineWithFeedback,
    };
});
jest.mock('@components/MenuItem', () => {
    function Root({children}: {children: ReactNode}) {
        return children;
    }
    function BrickRoadIndicator() {
        return null;
    }
    function Chevron() {
        return null;
    }
    function HelpText() {
        return null;
    }
    return {
        __esModule: true,
        default: {Root, BrickRoadIndicator, Chevron, HelpText},
    };
});
jest.mock('@components/MenuItem/presets/MenuItemField', () => {
    function Row({children}: {children: ReactNode}) {
        return children;
    }
    function MenuItemField() {
        return null;
    }
    MenuItemField.Row = Row;
    return {
        __esModule: true,
        default: MenuItemField,
    };
});
jest.mock('@pages/workspace/workflows/ToggleSettingsOptionRow', () => {
    function MockToggleSettingOptionRow({title, subtitle, isActive, switchSentryLabel, onToggle}: ToggleProps) {
        mockRenderedToggles.push({title, subtitle, isActive, switchSentryLabel, onToggle});
        return null;
    }
    return {
        __esModule: true,
        default: MockToggleSettingOptionRow,
    };
});

jest.mock('@hooks/useAccordionAnimation', () => ({
    __esModule: true,
    default: () => ({isAccordionExpanded: false, shouldAnimateAccordionSection: false}),
}));
jest.mock('@hooks/useExpensifyCardProgramFeeds', () => ({
    __esModule: true,
    default: () => ({}),
}));
jest.mock('@hooks/useTravelBillingFundID', () => ({
    __esModule: true,
    default: () => undefined,
}));
jest.mock('@hooks/useOnyx', () => ({
    __esModule: true,
    default: () => [undefined],
}));
jest.mock('@hooks/usePermissions', () => ({
    __esModule: true,
    default: () => ({isBetaEnabled: () => mockIsVendorMatchingBetaEnabled}),
}));
jest.mock('@hooks/useLocalize', () => ({
    __esModule: true,
    default: () => ({translate: (key: string, ...args: string[]) => (args.length ? `${key}:${args.join(',')}` : key)}),
}));
jest.mock('@hooks/useThemeStyles', () => ({
    __esModule: true,
    default: () => ({}),
}));
jest.mock('@libs/Navigation/Navigation', () => ({
    __esModule: true,
    default: {goBack: jest.fn(), navigate: jest.fn()},
}));
jest.mock('@libs/actions/connections/ZohoBooks', () => ({
    clearZohoBooksErrorField: jest.fn(),
    updateZohoBooksAutoCreateVendor: jest.fn(),
    updateZohoBooksAutoSync: jest.fn(),
    updateZohoBooksCanCreateVendors: jest.fn(),
    updateZohoBooksSyncExpensifyCardSettlements: jest.fn(),
    updateZohoBooksSyncReimbursedReports: jest.fn(),
    updateZohoBooksSyncTravelBillingSettlements: jest.fn(),
}));

const ZohoBooksAdvancedPage = require<{default: ComponentType<{policy: Policy}>}>('@pages/workspace/accounting/zohoBooks/advanced/ZohoBooksAdvancedPage').default;

function buildZohoBooksPolicy(isConfigured: boolean, canCreateVendors?: boolean): Policy {
    return createMock<Policy>({
        id: 'policy-zoho-1',
        connections: {
            zohoBooks: {
                config: {
                    isConfigured,
                    canCreateVendors,
                },
                data: {
                    bankAccounts: [],
                    accounts: [],
                },
            },
        },
    });
}

describe('ZohoBooksAdvancedPage', () => {
    beforeEach(() => {
        mockRenderedToggles.length = 0;
        mockIsVendorMatchingBetaEnabled = true;
        jest.clearAllMocks();
    });

    it('shows the Create Zoho Books vendors toggle off by default and dispatches updateZohoBooksCanCreateVendors when toggled', () => {
        // Given a configured Zoho Books workspace with canCreateVendors unset and vendor matching beta enabled
        const policy = buildZohoBooksPolicy(true);

        // When ZohoBooksAdvancedPage renders and the admin toggles Create Zoho Books vendors on
        render(<ZohoBooksAdvancedPage policy={policy} />);
        const createVendorsToggle = mockRenderedToggles.find((props) => props.switchSentryLabel === CONST.SENTRY_LABEL.WORKSPACE.ACCOUNTING.ZOHO_BOOKS.CAN_CREATE_VENDORS_SWITCH);

        // Then the toggle renders off by default and dispatches updateZohoBooksCanCreateVendors on toggle
        expect(createVendorsToggle).toBeDefined();
        expect(createVendorsToggle?.isActive).toBe(false);
        createVendorsToggle?.onToggle?.(true);
        expect(updateZohoBooksCanCreateVendors).toHaveBeenCalledWith('policy-zoho-1', true, undefined);
    });

    it('hides the Create Zoho Books vendors toggle when the connection is not configured', () => {
        // Given an unconfigured Zoho Books workspace
        const policy = buildZohoBooksPolicy(false, true);

        // When ZohoBooksAdvancedPage renders
        render(<ZohoBooksAdvancedPage policy={policy} />);

        // Then the Create Zoho Books vendors toggle is not rendered
        const createVendorsToggle = mockRenderedToggles.find((props) => props.switchSentryLabel === CONST.SENTRY_LABEL.WORKSPACE.ACCOUNTING.ZOHO_BOOKS.CAN_CREATE_VENDORS_SWITCH);
        expect(createVendorsToggle).toBeUndefined();
    });

    it('hides the Create Zoho Books vendors toggle when the vendor matching beta is disabled', () => {
        // Given a configured Zoho Books workspace with vendor matching beta disabled
        mockIsVendorMatchingBetaEnabled = false;
        const policy = buildZohoBooksPolicy(true, true);

        // When ZohoBooksAdvancedPage renders
        render(<ZohoBooksAdvancedPage policy={policy} />);

        // Then the Create Zoho Books vendors toggle is not rendered
        const createVendorsToggle = mockRenderedToggles.find((props) => props.switchSentryLabel === CONST.SENTRY_LABEL.WORKSPACE.ACCOUNTING.ZOHO_BOOKS.CAN_CREATE_VENDORS_SWITCH);
        expect(createVendorsToggle).toBeUndefined();
    });
});
