<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ChatGptController extends BaseController
{
    public function generate(Request $request): JsonResponse
    {
        $request->validate([
            'prompt' => 'required|string|max:1000',
            'max_tokens' => 'nullable|integer|min:1|max:4000',
            'temperature' => 'nullable|numeric|min:0|max:2'
        ]);

        try {
            // For now, return a simple response since ChatGPT integration is not implemented
            return response()->json([
                'success' => true,
                'message' => 'ChatGPT integration is not configured. Please configure your OpenAI API key in settings.',
                'data' => [
                    'text' => 'ChatGPT integration is not available. Please configure your OpenAI API key in the settings to use this feature.'
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to generate content: ' . $e->getMessage()
            ], 500);
        }
    }
}