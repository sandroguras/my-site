export const serviceGroups = [
	{
		label: 'Business automation',
		services: [
			{
				id: 'inbox',
				tab: 'Inbox automation',
				title: 'Spend less time in your inbox',
				body: 'AI sorts incoming email, routes requests to the right people and drafts replies using your company’s policies.',
				cta: 'Automate my inbox',
				steps: [
					'A customer emails about an unexpected charge.',
					'AI checks the account and drafts a reply using your billing policy.',
					'Your billing team reviews the draft and sends it with one click.'
				]
			},
			{
				id: 'docs',
				tab: 'Document processing',
				title: 'Catch deadlines buried in contracts',
				body: 'AI finds key dates, links them to the original clauses and flags missing details before you sign.',
				cta: 'Automate my paperwork',
				steps: [
					'A contract arrives in a shared folder.',
					'AI extracts dates and links them to the source clauses.',
					'A reviewer confirms the deadlines before adding reminders.'
				]
			},
			{
				id: 'notes',
				tab: 'Meeting automation',
				title: 'Turn conversations into assigned tasks',
				body: 'AI pulls decisions and action items from meeting notes, so everyone knows what to do next.',
				cta: 'Simplify my meetings',
				steps: [
					'Your team saves meeting notes in Google Docs.',
					'AI groups action items by owner and due date.',
					'The organizer checks the assignments and shares the list.'
				]
			},
			{
				id: 'leads',
				tab: 'Lead qualification',
				title: 'Spot the leads worth following up on',
				body: 'AI checks new inquiries against your sales criteria and sends promising leads to the right person.',
				cta: 'Qualify my leads',
				steps: [
					'A visitor requests a quote through your website.',
					'AI checks the request against your target industries, budget and timeline.',
					'Your sales rep gets a summary and a suggested follow-up question.'
				]
			},
			{
				id: 'crm',
				tab: 'CRM automation',
				title: 'Keep customer records up to date',
				body: 'Connect your inbox, calendar and CRM so your team can follow a deal without copying updates between apps.',
				cta: 'Connect my CRM',
				steps: [
					'A prospect emails a revised budget after a call.',
					'AI matches the email to the deal and flags the new amount for review.',
					'Once approved, the CRM updates the budget and schedules a follow-up.'
				]
			},
			{
				id: 'reports',
				tab: 'Reporting & analytics',
				title: 'See what changed this week',
				body: 'AI brings your numbers together, highlights unusual changes and sends a summary with links to the source data.',
				cta: 'Automate my reports',
				steps: [
					'Every Monday, the workflow pulls sales and refund data from your store.',
					'AI compares the numbers with last week and spots a spike in returns.',
					'Your team gets a breakdown by product in Slack.'
				]
			},
			{
				id: 'invoices',
				tab: 'Invoice processing',
				title: 'Get invoices ready for approval',
				body: 'AI extracts invoice details, matches them to purchase orders and flags discrepancies for your finance team.',
				cta: 'Simplify invoicing',
				steps: [
					'A supplier sends a PDF invoice to your accounts inbox.',
					'AI checks the line items and finds a price above the agreed rate.',
					'The buyer gets the invoice and the matching order to review side by side.'
				]
			},
			{
				id: 'social',
				tab: 'Social media automation',
				title: 'Turn one article into a week of posts',
				body: 'AI adapts your content for each channel and queues the drafts for approval.',
				cta: 'Plan my social posts',
				steps: [
					'You publish a new article on your blog.',
					'AI drafts a LinkedIn post, a short thread and a follow-up question in your voice.',
					'You edit and approve the posts before they go on the calendar.'
				]
			}
		]
	},
	{
		label: 'Custom AI',
		services: [
			{
				id: 'chatbots',
				tab: 'Custom AI chatbots',
				title: 'Answer customer questions around the clock',
				body: 'I build AI chatbots for your website or team chat. They can answer questions, look up records and hand complex cases to a person.',
				cta: 'Build my chatbot',
				steps: [
					'A signed-in customer asks where their order is.',
					'The chatbot checks the order and shares the latest tracking update.',
					'If the shipment is overdue, it opens a support ticket with the order details and conversation.'
				]
			},
			{
				id: 'ai-training',
				tab: 'AI knowledge bases',
				title: 'Get answers from your internal documents',
				body: 'I use your internal guides, policies and expert answers to train AI for your business. I connect it to the latest documents so it can cite its sources.',
				cta: 'Connect my knowledge base',
				steps: [
					'We select approved material and turn real questions into training examples.',
					'I fine-tune the model on those examples and test it on questions it hasn’t seen.',
					'Your experts review answers and citations, including cases where the AI should ask for help.'
				]
			},
			{
				id: 'on-premises',
				tab: 'On-premises AI',
				title: 'Run custom AI on your own servers',
				body: 'I set up AI on your hardware so your team can work with sensitive documents inside your network.',
				cta: 'Set up private AI',
				steps: [
					'We choose a model that fits your hardware and test it on a typical task.',
					'I deploy it behind your sign-in system and connect approved internal tools.',
					'We test access with different staff roles and set up monitoring and updates.'
				]
			}
		]
	},
	{
		label: 'Software development',
		services: [
			{
				id: 'planning',
				tab: 'Ticket generation',
				title: 'Turn a brief into tickets',
				body: 'AI turns feature requests into actionable tickets, complete with technical requirements, acceptance criteria and dependencies.',
				cta: 'Automate my backlog',
				steps: [
					'A customer asks for a CSV export of filtered orders.',
					'The planner maps the order filters, permissions and download code.',
					'It creates three linked tickets for the button, the CSV writer and the download tests.'
				]
			},
			{
				id: 'features',
				tab: 'AI coding agents',
				title: 'Build features from the backlog',
				body: 'Autonomous coding agents pick up tickets, write code, add tests and open pull requests for review.',
				cta: 'Build my AI development team',
				steps: [
					'A ticket asks for saved filters on the orders page.',
					'The agent stores filters in the URL and restores them on reload.',
					'Your team gets a preview link and a test showing that shared links work.'
				]
			},
			{
				id: 'bugs',
				tab: 'Automated bug fixes',
				title: 'Catch bugs and fix the cause',
				body: 'AI investigates failed tests, identifies the root cause, implements fixes and reruns checks until they pass.',
				cta: 'Automate bug fixing',
				steps: [
					'A CSV test finds that a comma in a customer name creates an extra column.',
					'The agent fixes field quoting and adds the failing name as a regression test.',
					'The tester reruns the full suite and attaches the results to the pull request.'
				]
			},
			{
				id: 'releases',
				tab: 'Release automation',
				title: 'Ship and verify each release',
				body: 'AI prepares release notes, deploys approved changes, verifies production and alerts your team if something goes wrong.',
				cta: 'Automate my releases',
				steps: [
					'The release agent groups the merged tickets and drafts release notes.',
					'It deploys to staging and runs a sample order export.',
					'After approval, it deploys to production, checks the download and alerts the team if it fails.'
				]
			}
		]
	}
];
