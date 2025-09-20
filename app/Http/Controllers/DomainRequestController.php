<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class DomainRequestController extends BaseController
{
    public function index()
    {
        return redirect()->route('dashboard');
    }
}
