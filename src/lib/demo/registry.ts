// The real Convex function modules, executed in the browser by the demo build.
import * as activities from '../../convex/activities';
import * as admin from '../../convex/admin';
import * as chats from '../../convex/chats';
import * as comments from '../../convex/comments';
import * as dashboard from '../../convex/dashboard';
import * as messages from '../../convex/messages';
import * as posts from '../../convex/posts';
import * as presence from '../../convex/presence';
import * as problems from '../../convex/problems';
import * as sectionResources from '../../convex/sectionResources';
import * as sections from '../../convex/sections';
import * as signals from '../../convex/signals';
import * as snapshots from '../../convex/snapshots';
import * as submissions from '../../convex/submissions';
import * as uploadedImages from '../../convex/uploadedImages';
import * as users from '../../convex/users';

export const modules: Record<string, Record<string, any>> = {
  activities,
  admin,
  chats,
  comments,
  dashboard,
  messages,
  posts,
  presence,
  problems,
  sectionResources,
  sections,
  signals,
  snapshots,
  submissions,
  uploadedImages,
  users,
};
