<?php

namespace Database\Seeders;

use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

// Creates (or resets) the public demo workspace behind the
// "Explore live project" button.
//
// Safe to run again at any time: it deletes only the demo workspace
// (found by its slug, and only if the demo account owns it) and
// rebuilds it with fresh, believable data. Real users and real
// workspaces are never touched.
//
// Run it with:  php artisan db:seed --class=DemoWorkspaceSeeder
class DemoWorkspaceSeeder extends Seeder
{
    // The six board columns every project starts with.
    // This matches ProjectController::DEFAULT_COLUMNS so demo boards
    // look exactly like boards a real user creates.
    private const COLUMNS = [
        ['name' => 'To-do', 'key' => 'to_do'],
        ['name' => 'In Progress', 'key' => 'in_progress'],
        ['name' => 'On Hold', 'key' => 'on_hold'],
        ['name' => 'In Review', 'key' => 'in_review'],
        ['name' => 'Completed', 'key' => 'completed'],
        ['name' => 'Cancelled', 'key' => 'cancelled'],
    ];

    public function run(): void
    {
        // Wrap everything in a transaction: either the whole demo
        // workspace is rebuilt, or nothing changes at all.
        DB::transaction(function () {
            // 1. The demo account visitors are signed in as.
            //    Its password is random and unknown to everyone, so the
            //    only way in is the demo-login endpoint.
            $demoUser = $this->makeUser('Alex Morgan', config('demo.email'));

            // Revoke any old demo tokens so a reset also signs out
            // whoever was exploring the previous copy.
            $demoUser->tokens()->delete();

            // 2. The rest of the team, so boards show real assignees.
            $team = [
                'priya' => $this->makeUser('Priya Sharma', 'priya.sharma@northwindstudio.com'),
                'daniel' => $this->makeUser('Daniel Kim', 'daniel.kim@northwindstudio.com'),
                'maria' => $this->makeUser('Maria Gonzalez', 'maria.gonzalez@northwindstudio.com'),
                'james' => $this->makeUser('James Carter', 'james.carter@northwindstudio.com'),
            ];

            // 3. Remove the previous demo workspace, if there is one.
            //    Deleting it cascades to its projects, lists, cards,
            //    comments, memberships and subscription.
            $existing = Workspace::where('slug', config('demo.workspace_slug'))->first();
            if ($existing) {
                // Safety check: never delete a workspace that belongs
                // to somebody else, even if the slug somehow matches.
                abort_unless(
                    $existing->owner_id === $demoUser->id,
                    500,
                    'Demo workspace slug is owned by another user; refusing to reset it.'
                );
                $existing->delete();
            }

            // 4. Create the fresh demo workspace.
            $workspace = Workspace::create([
                'name' => 'Northwind Studio',
                'slug' => config('demo.workspace_slug'),
                'owner_id' => $demoUser->id,
            ]);

            // 5. Add everyone as members with believable roles.
            $workspace->memberships()->create(['user_id' => $demoUser->id, 'role' => 'owner']);
            $workspace->memberships()->create(['user_id' => $team['priya']->id, 'role' => 'project_manager']);
            foreach (['daniel', 'maria', 'james'] as $key) {
                $workspace->memberships()->create(['user_id' => $team[$key]->id, 'role' => 'member']);
            }

            // 6. Put the workspace on the Pro plan so visitors can
            //    create projects and invite people without hitting
            //    the free-plan limits mid-exploration.
            $pro = Plan::firstOrCreate(
                ['slug' => 'pro'],
                ['name' => 'Pro', 'max_projects' => 100, 'max_members' => 100, 'price_cents' => 1900]
            );
            Subscription::create([
                'workspace_id' => $workspace->id,
                'plan_id' => $pro->id,
                'status' => 'active',
                'starts_at' => now(),
            ]);

            // 7. Build the three projects with their boards and tasks.
            //    Everyone who can be assigned a task, by short key.
            $people = ['alex' => $demoUser] + $team;

            foreach ($this->projects() as $projectData) {
                $this->makeProject($workspace, $people, $projectData);
            }
        });
    }

    // Create a user, or refresh the existing one with the same email.
    // The password is always a fresh random value nobody knows.
    private function makeUser(string $name, string $email): User
    {
        return User::updateOrCreate(
            ['email' => $email],
            ['name' => $name, 'password' => Str::random(40), 'email_verified_at' => now()]
        );
    }

    // Create one project, its six columns, and its cards.
    private function makeProject(Workspace $workspace, array $people, array $data): void
    {
        // The project (board) itself.
        $project = $workspace->projects()->create([
            'name' => $data['name'],
            'background' => $data['background'],
        ]);

        // Its columns, remembered by key so cards can find their column.
        $lists = [];
        foreach (self::COLUMNS as $position => $column) {
            $lists[$column['key']] = $project->lists()->create($column + ['position' => $position]);
        }

        // Its cards. Position is counted per column, top to bottom.
        $positions = [];
        foreach ($data['cards'] as $cardData) {
            $list = $lists[$cardData['column']];
            $position = $positions[$cardData['column']] ?? 0;
            $positions[$cardData['column']] = $position + 1;

            $card = $list->cards()->create([
                'title' => $cardData['title'],
                'description' => $cardData['description'] ?? null,
                'position' => $position,
                // A card's status matches the column it sits in.
                'status' => $cardData['column'],
                'priority' => $cardData['priority'] ?? 'medium',
                // Due dates are relative to today, so the board never
                // looks stale no matter when the seeder last ran.
                'due_date' => isset($cardData['due_in_days'])
                    ? now()->addDays($cardData['due_in_days'])->toDateString()
                    : null,
                'assignee_id' => isset($cardData['assignee'])
                    ? $people[$cardData['assignee']]->id
                    : null,
            ]);

            // A few cards carry comments, like a board in daily use.
            foreach ($cardData['comments'] ?? [] as $comment) {
                $card->comments()->create([
                    'user_id' => $people[$comment['by']]->id,
                    'body' => $comment['body'],
                ]);
            }
        }
    }

    // The demo content: three projects a small studio would really run.
    // due_in_days is relative to the day the seeder runs; a negative
    // number means the deadline has already passed.
    private function projects(): array
    {
        return [
            [
                'name' => 'Client Website Redesign',
                'background' => 'aurora',
                'cards' => [
                    ['column' => 'completed', 'title' => 'Audit current site analytics', 'priority' => 'medium', 'assignee' => 'priya', 'due_in_days' => -12, 'description' => 'Review the last 6 months of traffic and conversion data to see which pages earn their keep.'],
                    ['column' => 'completed', 'title' => 'Homepage wireframes', 'priority' => 'high', 'assignee' => 'maria', 'due_in_days' => -8, 'description' => 'Low-fidelity layouts for desktop and mobile, reviewed with the client.'],
                    ['column' => 'in_review', 'title' => 'New homepage design', 'priority' => 'high', 'assignee' => 'maria', 'due_in_days' => 2, 'description' => 'Final visual design based on the approved wireframes and brand palette.', 'comments' => [
                        ['by' => 'priya', 'body' => 'Client loved the hero section. They asked for a slightly larger headline on mobile.'],
                        ['by' => 'maria', 'body' => 'Updated — new version is in the shared folder for a final look.'],
                    ]],
                    ['column' => 'in_progress', 'title' => 'Build responsive navigation', 'priority' => 'high', 'assignee' => 'daniel', 'due_in_days' => 4, 'description' => 'Header and mobile menu, including the services dropdown.'],
                    ['column' => 'in_progress', 'title' => 'Migrate blog content', 'priority' => 'medium', 'assignee' => 'james', 'due_in_days' => 6, 'description' => 'Move 42 posts to the new structure and set up redirects for changed URLs.'],
                    ['column' => 'to_do', 'title' => 'Contact form with spam protection', 'priority' => 'medium', 'assignee' => 'daniel', 'due_in_days' => 9],
                    ['column' => 'to_do', 'title' => 'Performance pass: image compression', 'priority' => 'low', 'assignee' => 'james', 'due_in_days' => 13, 'description' => 'Compress hero images and lazy-load below-the-fold media. Target: under 2s on 4G.'],
                    ['column' => 'on_hold', 'title' => 'Online booking integration', 'priority' => 'medium', 'assignee' => 'priya', 'description' => 'Waiting on the client to confirm which booking provider they want to keep.'],
                ],
            ],
            [
                'name' => 'Mobile App Launch',
                'background' => 'ocean',
                'cards' => [
                    ['column' => 'completed', 'title' => 'Beta feedback roundup', 'priority' => 'medium', 'assignee' => 'priya', 'due_in_days' => -5, 'description' => 'Summarised feedback from 120 beta testers into launch fixes and later ideas.'],
                    ['column' => 'in_progress', 'title' => 'Fix push notification delay', 'priority' => 'urgent', 'assignee' => 'daniel', 'due_in_days' => 1, 'description' => 'Notifications arrive up to 10 minutes late on Android. Trace the queue worker first.', 'comments' => [
                        ['by' => 'daniel', 'body' => 'Found it — the worker was sleeping between jobs. Testing the fix now.'],
                    ]],
                    ['column' => 'in_review', 'title' => 'App Store screenshots', 'priority' => 'medium', 'assignee' => 'maria', 'due_in_days' => 3],
                    ['column' => 'to_do', 'title' => 'Write release notes', 'priority' => 'low', 'assignee' => 'alex', 'due_in_days' => 5],
                    ['column' => 'to_do', 'title' => 'Prepare support FAQ', 'priority' => 'medium', 'assignee' => 'james', 'due_in_days' => 7, 'description' => 'Cover account recovery, billing, and notification settings — the top beta questions.'],
                    ['column' => 'on_hold', 'title' => 'Tablet layout', 'priority' => 'low', 'assignee' => 'maria', 'description' => 'Planned for the release after launch, once phone layouts are stable.'],
                ],
            ],
            [
                'name' => 'Spring Marketing Campaign',
                'background' => 'sunset',
                'cards' => [
                    ['column' => 'completed', 'title' => 'Campaign brief and budget', 'priority' => 'high', 'assignee' => 'alex', 'due_in_days' => -9],
                    ['column' => 'in_progress', 'title' => 'Landing page copy', 'priority' => 'high', 'assignee' => 'james', 'due_in_days' => 3, 'description' => 'Headline, three benefit sections, and FAQ. Keep it under 400 words.'],
                    ['column' => 'in_progress', 'title' => 'Ad creative: three variants', 'priority' => 'medium', 'assignee' => 'maria', 'due_in_days' => 5],
                    ['column' => 'in_review', 'title' => 'Email sequence draft', 'priority' => 'medium', 'assignee' => 'priya', 'due_in_days' => 4, 'comments' => [
                        ['by' => 'alex', 'body' => 'Second email feels long. Can we cut it to the one story and the call to action?'],
                    ]],
                    ['column' => 'to_do', 'title' => 'Book photographer for product shots', 'priority' => 'medium', 'assignee' => 'priya', 'due_in_days' => 8],
                    ['column' => 'to_do', 'title' => 'Set up conversion tracking', 'priority' => 'high', 'assignee' => 'daniel', 'due_in_days' => 10],
                    ['column' => 'cancelled', 'title' => 'Print magazine placement', 'priority' => 'low', 'assignee' => 'alex', 'description' => 'Dropped after the budget review — digital channels cover the same audience for less.'],
                ],
            ],
        ];
    }
}
