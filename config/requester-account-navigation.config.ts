import { NavigationConfigSchema } from '@/components/ui/bcm/navigation-config.schema';
import pathsConfig from './path.config';

const routes = [
  {
    label: 'requester:hireTalent',
    children: [
      {
        label: 'requester:jobPostings',
        path: pathsConfig.requester.requesterJobPost,
      },
      {
        label: 'requester:pendingOffers',
        path: pathsConfig.requester.requesterPendingOffers,
      },
      {
        label: 'requester:searchforTalent',
        path: pathsConfig.requester.requesterSearchForTalent,
      },
      {
        label: 'requester:talentYouHired',
        path: pathsConfig.requester.requesterTalentYouHired,
      },
      {
        label: 'requester:talentYouSaved',
        path: pathsConfig.requester.requesterTalentYouSaved,
      },
    ],
    icon: 'arrow-down',
  },
  {
    label: 'requester:manageWork',
    children: [
      {
        label: 'requester:yourContracts',
        path: pathsConfig.requester.requesterYourContracts,
      },
      {
        label: 'requester:timesheets',
        path: pathsConfig.requester.requesterTimesheets,
      },
      {
        label: 'requester:timebyfreelancer',
        path: pathsConfig.requester.requesterTimeByFreelancer,
      },
      {
        label: 'requester:workdiary',
        path: pathsConfig.requester.requesterWorkDiary,
      },
      {
        label: 'requester:customExport',
        path: pathsConfig.requester.requesterCustomExport,
      },
    ],
    icon: 'arrow-down',
  },
  {
    label: 'requester:reports',
    children: [
      {
        label: 'requester:weeklyFinancialSummary',
        path: pathsConfig.requester.requesterWeeklyFinancialSummary,
      },
      {
        label: 'requester:transactionHistory',
        path: pathsConfig.requester.requesterTransactionHistory,
      },
      {
        label: 'requester:spendingByActivity',
        path: pathsConfig.requester.requesterSpendingByActivity,
      },
    ],
    icon: 'arrow-down',
  },
  {
    label: 'requester:messages',
    path: pathsConfig.requester.requesterMessages,
  },
];

export const requesterAccountNavigationConfig = NavigationConfigSchema.parse({
  routes,
  style: process.env.NEXT_PUBLIC_USER_NAVIGATION_STYLE,
  sidebarCollapsed: process.env.NEXT_PUBLIC_HOME_SIDEBAR_COLLAPSED,
});
