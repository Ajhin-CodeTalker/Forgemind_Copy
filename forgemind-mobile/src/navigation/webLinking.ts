import type { LinkingOptions, NavigatorScreenParams, ParamListBase } from '@react-navigation/native';
import type { ProjectChooserStackParamList } from './ProjectChooserStackNavigator';
import type { ProjectListStackParamList } from './ProjectListStackNavigator';
import type { ProjectStackParamList } from './ProjectStackNavigator';
import type { CharacterStackParamList } from './CharacterStackNavigator';
import type { OwnedItemStackParamList } from './OwnedItemStackNavigator';
import type { MarketplaceStackParamList } from './MarketplaceStackNavigator';
import type { ProfileStackParamList } from './ProfileStackNavigator';
import type { EventsStackParamList } from './EventsStackNavigator';
import type { LogisticsStackParamList } from './LogisticsStackNavigator';

type WebRootParamList = {
  Home: NavigatorScreenParams<ProjectStackParamList>;
  Projects: NavigatorScreenParams<ProjectListStackParamList>;
  Plan: NavigatorScreenParams<ProjectChooserStackParamList>;
  You: NavigatorScreenParams<ProfileStackParamList>;
  Characters: NavigatorScreenParams<CharacterStackParamList>;
  OwnedItems: NavigatorScreenParams<OwnedItemStackParamList>;
  Marketplace: NavigatorScreenParams<MarketplaceStackParamList>;
  Profile: NavigatorScreenParams<ProfileStackParamList>;
  Events: NavigatorScreenParams<EventsStackParamList>;
  Logistics: NavigatorScreenParams<LogisticsStackParamList>;
  Meetups: undefined;
};

// These describe the existing navigators; they are not a second route/state store.
const stack = <T extends ParamListBase>(path: string, initialRouteName: keyof T & string, names: (keyof T & string)[]) => ({
  path, initialRouteName,
  screens: Object.fromEntries(names.map(name => [name, name === initialRouteName ? '' : name])),
});

const profile = stack<ProfileStackParamList>('profile', 'ProfileMain', [
  'ProfileMain', 'RequestOrganizerAccess', 'HolderReviewQueue', 'VerifyCosplayers',
  'VerifyStaff', 'ManageStaff', 'CalendarManage', 'CalendarApproval', 'ShareableCard',
  'AppearanceHub', 'CosplayDiary', 'PortfolioManagement', 'Diagnostics', 'Preview3DTest',
]);

export const cosplayerWebLinking: LinkingOptions<WebRootParamList> = {
  prefixes: [],
  config: {
    initialRouteName: 'Home',
    screens: {
      Home: {
        path: '', initialRouteName: 'ProjectsList',
        screens: {
          ProjectsList: '', AllProjects: 'home/projects', NewBrief: 'projects/new',
          CreateProject: 'projects/create',
          ProjectDashboard: 'projects/:projectId',
          ProjectPlanning: 'projects/:projectId/planning',
          PlanningBrief: 'briefing', // standalone brief; projectId remains a query parameter
          ReferenceReview: 'projects/:projectId/components',
          CharacterCatalog: 'projects/:projectId/characters',
          ContestsList: 'contests', CalendarBrowse: 'calendar',
          EventMeetups: 'events/:eventId/meetups', InviteMeetupsHome: 'invites',
          CreateInviteMeetup: 'invites/new', InviteMeetupDetail: 'invites/:meetupId',
          JoinInviteMeetup: 'invites/:meetupId/join',
        },
      },
      Projects: { path: 'projects', initialRouteName: 'AllProjects', screens: { AllProjects: '' } },
      Plan: {
        path: 'plan', initialRouteName: 'ProjectChooser',
        screens: {
          ProjectChooser: '', ProjectDashboard: ':projectId',
          ProjectPlanning: ':projectId/planning', PlanningBrief: 'briefing',
          ReferenceReview: ':projectId/components', CharacterCatalog: ':projectId/characters',
        },
      },
      You: { ...profile, path: 'you' },
      Characters: stack<CharacterStackParamList>('characters', 'BrowseCharacters', ['BrowseCharacters', 'CreateCharacter', 'ProjectPlanning', 'About3DPreview', 'VariantList', 'MatchResults']),
      OwnedItems: stack<OwnedItemStackParamList>('items', 'OwnedList', ['OwnedList', 'EntryMethod', 'PhotoEntry', 'TextEntry', 'VoiceEntry', 'ItemConfirm', 'OwnedDetail']),
      Marketplace: stack<MarketplaceStackParamList>('marketplace', 'MarketplaceHome', ['MarketplaceHome', 'MarketplaceRegistration', 'CreateListing', 'ListingDetail', 'MakeOffer', 'OfferLog', 'OfferDetail', 'CommissionProgress', 'ChatList', 'ChatThread']),
      Profile: profile,
    },
  },
};

export const organizerWebLinking: LinkingOptions<WebRootParamList> = {
  prefixes: [],
  config: {
    screens: {
      Events: stack<EventsStackParamList>('events', 'EventsHome', ['EventsHome', 'CreateEvent', 'EventDetail', 'ContestManage', 'GroupMeetup']),
      Logistics: stack<LogisticsStackParamList>('logistics', 'LogisticsHome', ['LogisticsHome', 'EventLogistics', 'AddLogisticsEntry', 'LogisticsEntryDetail']),
      Meetups: 'meetups',
      Profile: profile,
    },
  },
};
