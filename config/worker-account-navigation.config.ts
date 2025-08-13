import { NavigationConfigSchema } from '@components/ui/bcm/navigation-config.schema';

import featureFlagsConfig from '@/config/feature-flags.config';
import pathsConfig from '@/config/path.config';

const routes = [
  {
    label: 'worker:findWork',
    children: [
      {
        label: 'worker:findWork',
        path: pathsConfig.worker.workerBestMatch,
        end: true,
      },
      {
        label: 'worker:savedJobs',
        path: pathsConfig.worker.workerSavedJobs,
        end: true,
      },
      {
        label: 'worker:proposalsAndOffers',
        path: pathsConfig.worker.workerProposalsAndOffers,
        end: true,
        divider: true,
      },
      {
        label: 'worker:yourServices',
        path: pathsConfig.worker.workerYourServices,
        end: true,
      },
    ],
    icon: 'arrow-down',
    divider: true,
  },

  {
    label: 'worker:deliverWork',
    children: [
      {
        label: 'worker:yourActiveContracts',
        path: pathsConfig.worker.workerYourServices,
        end: true,
      },
      {
        label: 'worker:contractHistory',
        path: pathsConfig.worker.workerContractHistory,
        end: true,
      },
      {
        label: 'worker:hourlyWorkDiary',
        path: pathsConfig.worker.workerHourlyWorkDiary,
        end: true,
      },
    ],
    icon: 'arrow-down',
  },

  {
    label: 'worker:manageFinances',
    children: [
      {
        label: 'worker:financialOverview',
        path: pathsConfig.worker.workerFinancialOverview,
        end: true,
      },
      {
        label: 'worker:yourReports',
        path: pathsConfig.worker.workerYourReports,
        end: true,
      },
      {
        label: 'worker:billingAndEarnings',
        path: pathsConfig.worker.workerBillingAndEarnings,
        end: true,
      },
    ],
    icon: 'arrow-down',
  },
  {
    label: 'worker:messages',
    path: pathsConfig.worker.messages,
  },
];

if (featureFlagsConfig.enablePersonalAccountBilling) {
  routes.push({
    label: 'common:routes.billing',
    path: pathsConfig.worker.workerAccountBilling,
  });
}

export const personalAccountNavigationConfig = NavigationConfigSchema.parse({
  routes,
  style: process.env.NEXT_PUBLIC_USER_NAVIGATION_STYLE,
  sidebarCollapsed: process.env.NEXT_PUBLIC_HOME_SIDEBAR_COLLAPSED,
});
