export interface ExternalProviderInterface {
  id?: string;
  name?: string;
  apiUrl?: string;
}

export interface ProviderInterface { id?: string; name?: string; }
export interface ProgramInterface {
  id?: string;
  providerId?: string;
  name?: string;
  slug?: string;
  image?: string;
  shortDescription?: string;
  description?: string;
  videoEmbedUrl?: string;
  live?: boolean;
  aboutSection?: string;
  age?: string;
  sort?: number;
}
export interface StudyInterface {
  id?: string;
  programId?: string;
  name?: string;
  slug?: string;
  image?: string;
  shortDescription?: string;
  description?: string;
  videoEmbedUrl?: string;
  live?: boolean;
  sort?: number;
  lessonCount?: number;
}
export interface StudyCategoryInterface {
  id?: string;
  programId?: string;
  studyId?: string;
  categoryName?: string;
  sort?: number;
}
export interface LessonInterface {
  id?: string;
  studyId?: string;
  name?: string;
  slug?: string;
  title?: string;
  image?: string;
  description?: string;
  live?: boolean;
  sort?: number;
  videoEmbedUrl?: string;
  bottomLine?: string;
  verse?: string;
  parentQuestion?: string;
  parentNote?: string;
}

export interface FileInterface {
  id?: string;
  resourceId?: string;
  fileName?: string;
  contentPath?: string;
  fileType?: string;
  size?: number;
  dateModified?: Date;
  fileContents?: string;
  thumbPath?: string;
  contentType?: string;
  contentId?: string;
}

export interface VenueInterface {
  id?: string;
  lessonId?: string;
  name?: string;
  sections?: SectionInterface[];
  sort?: number;
}
export interface SectionInterface {
  id?: string;
  lessonId?: string;
  venueId?: string;
  name?: string;
  sort?: number;
  materials?: string;
  roles?: RoleInterface[];
}
export interface RoleInterface {
  id?: string;
  lessonId?: string;
  sectionId?: string;
  name?: string;
  sort?: number;
  actions?: ActionInterface[];
}
export interface ActionInterface {
  id?: string;
  lessonId?: string;
  roleId?: string;
  actionType?: string;
  content?: string;
  sort?: number;
  resourceId?: string | null;
  assetId?: string | null;
  addOnId?: string | null;
  externalVideoId?: string | null;
}

export interface AssetInterface {
  id?: string;
  resourceId?: string;
  fileId?: string;
  name?: string;
  sort?: number;
  file?: FileInterface;
}
export interface VariantInterface {
  id?: string;
  resourceId?: string;
  fileId?: string;
  name?: string;
  downloadDefault?: boolean;
  playerDefault?: boolean;
  hidden?: boolean;
  file?: FileInterface;
}
export interface BundleInterface {
  id?: string;
  contentType?: string;
  contentId?: string;
  name?: string;
  fileId?: string;
  pendingUpdate?: boolean;
  dateModified?: Date | string;
  resources?: ResourceInterface[];
  file?: FileInterface;
  contentName?: string;
}
export interface ExternalVideoInterface {
  id?: string;
  contentType?: string;
  contentId?: string;
  name?: string;
  videoProvider?: string;
  videoId?: string;
  seconds?: string;
  loopVideo?: boolean;
  download720?: string;
  download1080?: string;
  download4k?: string;
  play720?: string;
  play1080?: string;
  play4k?: string;
  thumbnail?: string;
  downloadsExpire?: Date;
}
export interface ResourceInterface {
  id?: string;
  bundleId?: string;
  category?: string;
  name?: string;
  variants?: VariantInterface[];
  assets?: AssetInterface[];
  loopVideo?: boolean;
}
export interface ClassroomInterface {
  id?: string;
  churchId?: string;
  name?: string;
  recentGroupId?: string | null;
  upcomingGroupId?: string | null;
}

export interface CustomizationInterface {
  id?: string;
  churchId?: string;
  venueId?: string;
  classroomId?: string;
  contentType?: string;
  contentId?: string;
  action?: string;
  actionContent?: string | number;
}

export interface YearPlanWeekInterface {
  id?: string;
  churchId?: string;
  yearPlanId?: string;
  week?: number;
  lessonId?: string;
  externalProviderId?: string;
  programId?: string;
  studyId?: string;
  venueId?: string;
  studyName?: string;
  lessonName?: string;
  venueName?: string;
  anchor?: string;
}

export interface YearPlanInterface {
  id?: string;
  churchId?: string;
  name?: string;
  slug?: string;
  programId?: string;
  venuePreference?: string;
  startMonth?: number;
  sort?: number;
  live?: boolean;
  weeks?: YearPlanWeekInterface[];
}

export interface ScheduleInterface {
  id?: string;
  churchId?: string;
  classroomId?: string;
  scheduledDate?: Date;
  externalProviderId?: string | null;
  programId?: string;
  studyId?: string;
  lessonId?: string;
  venueId?: string;
  displayName?: string;
}

export interface CopySectionInterface {
  sourceLessonId?: string;
  sourceVenueId?: string;
  sourceSectionId?: string;
}

export interface AddOnInterface {
  id?: string;
  providerId?: string;
  category?: string;
  name?: string;
  image?: string;
  addOnType?: string;
  fileId?: string;
}

export interface PlaylistFileInterface {
  name: string;
  url: string;
  seconds: number;
  loopVideo: boolean;
}

export interface PresenterSlideInterface extends PlaylistFileInterface { section?: string; }

export interface FeedActionInterface {
  actionType?: string;
  content?: string;
  role?: string;
  files?: FeedFileInterface[];
  id?: string;
  sort?: number;
  roleId?: string;
}
export interface FeedDownloadInterface { name?: string; files?: FeedFileInterface[]; }
export interface FeedFileInterface {
  name?: string;
  url?: string;
  streamUrl?: string;
  bytes?: number;
  fileType?: string;
  seconds?: number;
  thumbnail?: string;
  loop?: boolean;
  id?: string;
  expires?: Date;
}
export interface FeedSectionInterface {
  name?: string;
  actions?: FeedActionInterface[];
  materials?: string;
  id?: string;
  sort?: number;
}
export interface FeedVenueInterface {
  id?: string;
  name?: string;
  lessonId: string;
  lessonName?: string;
  lessonImage?: string;
  lessonDescription?: string;
  bottomLine?: string;
  verse?: string;
  parentQuestion?: string;
  parentNote?: string;
  studyName?: string;
  studySlug?: string;
  programName?: string;
  programSlug?: string;
  programAbout?: string;
  downloads?: FeedDownloadInterface[];
  sections?: FeedSectionInterface[];
}

export interface FeedVenueLinkInterface {
  id?: string;
  name?: string;
  apiUrl?: string;
}
export interface FeedLessonInterface {
  id?: string;
  name?: string;
  slug?: string;
  image?: string;
  description?: string;
  bottomLine?: string;
  verse?: string;
  parentQuestion?: string;
  parentNote?: string;
  venues: FeedVenueLinkInterface[];
}
export interface FeedStudyInterface {
  id?: string;
  name?: string;
  slug?: string;
  image?: string;
  description?: string;
  lessons: FeedLessonInterface[];
}
export interface FeedProgramInterface {
  id?: string;
  name?: string;
  slug?: string;
  image?: string;
  description?: string;
  studies: FeedStudyInterface[];
}
export interface FeedListInterface { programs?: FeedProgramInterface[]; }

// Additional interfaces for strong typing
export interface PresignedUploadInterface {
  url: string;
  key: string;
  fields: Record<string, string>;
}

export interface LessonTreeInterface {
  programs?: Array<{
    id: string;
    name: string;
    studies?: Array<{
      id: string;
      name: string;
      lessons?: Array<{
        id: string;
        name: string;
        venues?: Array<{ id: string; name: string; }>;
      }>;
    }>;
  }>;
}

export interface PlaylistMessageInterface { name?: string; files?: PlaylistFileInterface[]; }

export interface PlaylistResponseInterface { messages?: PlaylistMessageInterface[]; }

export interface StudyStatsInterface { studyName: string; downloadCount: number; }

export interface LessonFeedDataInterface {
  venues: FeedVenueInterface[];
  providerId?: string;
  programId?: string;
  studyId?: string;
  lessonId?: string;
  venueId?: string;
}

export interface ProviderStatsInterface { providers: number; studies: number; lessons: number; }

export interface DownloadGeoInterface {
  lat: number;
  lon: number;
  city?: string;
  state?: string;
  country?: string;
  totalDownloads?: number;
}
