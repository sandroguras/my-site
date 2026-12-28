export const serviceGroups = [
	{
		id: 'software-development',
		color: '#ffbf36',
		title: 'Automate the path from ticket to release.',
		body: 'I connect your issue tracker, codebase and deployment tools. AI agents open pull requests, write regression tests and verify releases. Your engineers decide what ships.',
		label: 'Software development',
		services: [
			{
				id: 'planning',
				tab: 'Backlog management',
				title: 'Automated backlog management',
				body: 'I build AI agents that read product briefs alongside your codebase and break features into tickets your engineers can review.',
				capabilities: [
					'Identify technical requirements and open questions',
					'Split features into tasks and subtasks',
					'Draft acceptance criteria for each ticket',
					'Link dependencies across tickets',
					'Create tickets in Jira, Linear or GitHub'
				],
				outcome:
					'A backlog organized by dependency, with a clear scope and a definition of done for each ticket.'
			},
			{
				id: 'features',
				tab: 'AI coding agents',
				title: 'AI coding agents',
				body: 'I connect coding agents to your repository and issue tracker so they can work on tickets your engineers approve.',
				capabilities: [
					'Map a ticket to the files it affects',
					'Draft code changes on a separate branch',
					'Add tests and run your existing checks',
					'Open a pull request linked to the ticket'
				],
				outcome:
					'A pull request with a summary of the changes, test results and any questions your reviewers need to resolve.'
			},
			{
				id: 'bugs',
				tab: 'Automated bug fixes',
				title: 'Bug investigation and fixes',
				body: 'I build agents that investigate failed tests and production errors, then propose fixes for your engineers to review.',
				capabilities: [
					'Group related failures and collect relevant logs',
					'Trace errors to recent code changes',
					'Write a regression test to reproduce the bug',
					'Run the proposed fix against your test suite'
				],
				outcome:
					'A proposed patch with test results, or an investigation report if the agent can’t reproduce the issue.'
			},
			{
				id: 'releases',
				tab: 'Release automation',
				title: 'Release automation',
				body: 'I build deployment pipelines around your existing test suite, environments and approval rules.',
				capabilities: [
					'Draft release notes from merged changes',
					'Deploy to staging and run smoke tests',
					'Release to production after approval',
					'Check critical workflows and alert the team to failures'
				],
				outcome:
					'A repeatable release process with a record of what shipped, who approved it and which checks passed.'
			}
		]
	},
	{
		id: 'custom-ai',
		color: '#86c2ff',
		title: 'Find answers in your internal docs.',
		body: 'I build AI assistants that answer questions about your systems and link back to the relevant guides, policies and technical decisions.',
		label: 'Custom AI',
		services: [
			{
				id: 'chatbots',
				tab: 'Custom AI chatbots',
				title: 'Custom support chatbots',
				body: 'I build chatbots for your website or team chat that use your help articles and connect to your support tools.',
				capabilities: [
					'Answer common questions from approved content',
					'Look up records the user has permission to see',
					'Collect missing details before opening a ticket',
					'Route complex requests to the right team'
				],
				outcome:
					'A working chatbot connected to your help desk. When a person takes over, they get the conversation and relevant account details.'
			},
			{
				id: 'ai-training',
				tab: 'AI knowledge bases',
				title: 'Internal knowledge search',
				body: 'I build an AI search assistant that answers questions from your internal guides, policies and engineering docs.',
				capabilities: [
					'Index new and updated documents',
					'Limit search results to files each user can access',
					'Link answers to the relevant source passages',
					'Flag unanswered questions for subject experts'
				],
				outcome:
					'A searchable knowledge base with citations your team can check and a list of gaps in your documentation.'
			},
			{
				id: 'on-premises',
				tab: 'On-premises AI',
				title: 'AI on your own servers',
				body: 'I select and deploy a model that fits your hardware and test it against the tasks your team needs it to perform.',
				capabilities: [
					'Deploy model versions using repeatable scripts',
					'Apply access rules through your sign-in system',
					'Monitor response times and hardware usage',
					'Run quality checks before model updates'
				],
				outcome:
					'A private AI service on your infrastructure, with performance benchmarks and instructions for updates and rollback.'
			}
		]
	},
	{
		id: 'business-automation',
		color: '#ff883f',
		title: 'Enter the details once.',
		body: 'I connect your inbox, CRM and reporting tools so a new inquiry updates the right records and reaches the right person.',
		label: 'Business automation',
		services: [
			{
				id: 'inbox',
				tab: 'Inbox automation',
				title: 'Shared inbox automation',
				body: 'I connect your shared inbox to your customer records and support policies so your team can review replies in context.',
				capabilities: [
					'Sort messages by topic and urgency',
					'Assign requests to the right person',
					'Draft replies using approved policies',
					'Flag conversations waiting for a response'
				],
				outcome:
					'An organized queue with an owner for each request and drafts your team can edit before sending.'
			},
			{
				id: 'docs',
				tab: 'Document processing',
				title: 'Document processing',
				body: 'I build workflows that turn contracts, forms and PDFs into structured records your team can verify.',
				capabilities: [
					'Extract dates, names and key terms',
					'Link each value to its source in the document',
					'Flag missing or conflicting information',
					'Create reminders for confirmed deadlines'
				],
				outcome:
					'A searchable register of documents and deadlines, with uncertain entries set aside for review.'
			},
			{
				id: 'notes',
				tab: 'Meeting follow-up',
				title: 'Meeting follow-up',
				body: 'I connect your meeting notes to your project tools so decisions and commitments carry over into the work itself.',
				capabilities: [
					'Summarize decisions from notes and transcripts',
					'Extract action items, owners and due dates',
					'Flag tasks that still need an owner',
					'Publish approved tasks to your project board'
				],
				outcome:
					'A meeting recap linked to assigned tasks, with unresolved questions ready for the next discussion.'
			},
			{
				id: 'leads',
				tab: 'Lead qualification',
				title: 'Lead qualification',
				body: 'I build a workflow that checks new inquiries against your sales criteria and routes them to the right rep.',
				capabilities: [
					'Collect inquiries from forms and email',
					'Check budget, timing and project fit',
					'Flag missing details and draft follow-up questions',
					'Assign leads by territory or specialty'
				],
				outcome:
					'A prioritized lead queue with a reason for each ranking and a suggested next step for the sales rep.'
			},
			{
				id: 'crm',
				tab: 'CRM automation',
				title: 'CRM updates',
				body: 'I connect email and calendar activity to your CRM so reps can track a deal without retyping every conversation.',
				capabilities: [
					'Match messages and meetings to open deals',
					'Log customer interactions',
					'Flag changes to deal value or timing for approval',
					'Schedule follow-ups from confirmed commitments'
				],
				outcome:
					'A current timeline for each deal, including the latest conversation and the next follow-up date.'
			},
			{
				id: 'reports',
				tab: 'Reporting & analytics',
				title: 'Automated reporting',
				body: 'I connect your data sources and define how each metric is calculated with your team.',
				capabilities: [
					'Collect and reconcile figures across tools',
					'Compare results with previous periods',
					'Flag unusual changes and missing data',
					'Deliver scheduled reports by email or Slack'
				],
				outcome:
					'A recurring report that highlights what changed and links each figure to the underlying data.'
			},
			{
				id: 'invoices',
				tab: 'Invoice processing',
				title: 'Invoice review and matching',
				body: 'I connect your accounts inbox to your purchasing system so finance can review invoices alongside the original orders.',
				capabilities: [
					'Extract vendor details, totals and line items',
					'Match invoices to purchase orders',
					'Flag duplicates and price discrepancies',
					'Route exceptions to the person who can resolve them'
				],
				outcome:
					'An approval queue with matched documents and discrepancies highlighted before anyone authorizes payment.'
			},
			{
				id: 'social',
				tab: 'Social media automation',
				title: 'Social media publishing',
				body: 'I build a publishing workflow that adapts your articles and announcements for each channel in your brand’s voice.',
				capabilities: [
					'Draft posts from approved source material',
					'Adapt length and formatting for each channel',
					'Send drafts to editors for review',
					'Schedule approved posts on your calendar'
				],
				outcome:
					'A content calendar with editable drafts, links to the original material and a clear approval status for every post.'
			}
		]
	}
];
