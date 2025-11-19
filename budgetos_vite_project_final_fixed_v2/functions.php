<?php
// Add to your theme's functions.php
function budgetos_enqueue_assets() {
    $base = get_stylesheet_directory_uri() . '/react-app';
    wp_enqueue_style('budgetos_css', $base . '/assets/index.css', array(), null);
    wp_enqueue_script('budgetos_js', $base . '/assets/index.js', array(), null, true);
}
add_action('wp_enqueue_scripts', 'budgetos_enqueue_assets');

function budgetos_shortcode() {
    wp_enqueue_style('budgetos_css');
    wp_enqueue_script('budgetos_js');
    return '<div id="root" style="min-height:600px"></div>';
}
add_shortcode('budgetos_app', 'budgetos_shortcode');
?>