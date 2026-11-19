/*!
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { File, Permission } from '@nextcloud/files'
import { createTestingPinia } from '@pinia/testing'
import { shallowMount } from '@vue/test-utils'
import { describe, expect, test, vi } from 'vitest'
import NcActions from '@nextcloud/vue/components/NcActions'
import FileEntryActions from './FileEntryActions.vue'

vi.mock('@nextcloud/auth')

const source = new File({
	id: 42,
	source: 'http://nextcloud.local/remote.php/dav/files/test/report.pdf',
	root: '/files/test',
	owner: 'test',
	mime: 'application/pdf',
	permissions: Permission.READ,
})

/**
 * Mount the actions of a file entry, in grid mode to skip measuring the inline actions
 *
 * @param opened - Whether the actions menu of the entry is open
 */
function mountActions(opened: boolean) {
	return shallowMount(FileEntryActions, {
		props: { source, opened, gridMode: true },
		global: {
			plugins: [createTestingPinia({ createSpy: vi.fn })],
		},
	})
}

describe('FileEntryActions.vue', () => {
	test('passes the opened state to the actions menu', () => {
		const wrapper = mountActions(true)

		expect(wrapper.getComponent(NcActions).props('open')).toBe(true)
	})

	test('opens as soon as the actions menu opens', async () => {
		const wrapper = mountActions(false)

		await wrapper.getComponent(NcActions).vm.$emit('update:open', true)

		expect(wrapper.emitted('update:opened')).toEqual([[true]])
	})

	test('closes as soon as the actions menu closes', async () => {
		const wrapper = mountActions(true)

		await wrapper.getComponent(NcActions).vm.$emit('update:open', false)

		expect(wrapper.emitted('update:opened')).toEqual([[false]])
	})

	// `closed` follows the closing transition: it can come after the menu was opened again, or never without animations
	test('ignores the end of a closing transition', async () => {
		const wrapper = mountActions(true)

		await wrapper.getComponent(NcActions).vm.$emit('closed')

		expect(wrapper.emitted('update:opened')).toBeUndefined()
	})
})
