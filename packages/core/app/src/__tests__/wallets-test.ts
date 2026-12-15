import type { Wallet } from '@wallet-standard/base';

import { getWallets } from '../wallets.js';

const wallet: Wallet = {
    version: '1.0.0',
    name: 'Foo',
    icon: 'data:image/png;base64,',
    chains: [],
    features: {},
    accounts: [],
};

describe('Wallets.register', () => {
    const { get, on, register } = getWallets();

    it('emits each wallet once in registration order', () => {
        const other = { ...wallet, name: 'Bar' };
        const registered = jest.fn();
        const unregistered = jest.fn();
        const offRegister = on('register', registered);
        const offUnregister = on('unregister', unregistered);

        const unregister = register(wallet, other, wallet);
        const snapshot = get();
        unregister();
        offRegister();
        offUnregister();

        expect(snapshot).toEqual([wallet, other]);
        expect(registered).toHaveBeenCalledWith(wallet, other);
        expect(unregistered).toHaveBeenCalledWith(wallet, other);
    });

    it('does not unregister a later registration of the same wallet', () => {
        const unregister = register(wallet);
        unregister();
        const unregisterAgain = register(wallet);
        const snapshot = get();
        const unregistered = jest.fn();
        const off = on('unregister', unregistered);

        unregister();
        const current = get();
        off();
        unregisterAgain();

        expect(current).toBe(snapshot);
        expect(unregistered).not.toHaveBeenCalled();
    });

    it('ignores a repeated call from an unregister listener', () => {
        const unregister = register(wallet);
        const unregistered = jest.fn().mockImplementationOnce(unregister);
        const off = on('unregister', unregistered);

        unregister();
        off();

        expect(unregistered).toHaveBeenCalledTimes(1);
    });
});
