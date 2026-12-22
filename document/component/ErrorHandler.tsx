'use client';

import { Component } from 'react';

const isWebExtensionRejection = (reason: unknown) =>
    reason instanceof Error &&
    /(?:chrome|moz|safari-web|ms-browser)-extension:\/\//i.test(reason.stack ?? '');

export class ErrorHandler extends Component {
    componentDidMount() {
        window.addEventListener('unhandledrejection', this.handleRejection);
    }

    componentWillUnmount() {
        window.removeEventListener('unhandledrejection', this.handleRejection);
    }

    handleRejection = ({ reason }: PromiseRejectionEvent) =>
        !isWebExtensionRejection(reason) &&
        alert(reason instanceof Error ? reason.message : String(reason));

    render() {
        return null;
    }
}
